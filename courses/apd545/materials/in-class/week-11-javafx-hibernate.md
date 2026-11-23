Source: <APD545 Week 11 교수님 샘플 코드 WK_11_JavaFxAndHibernate (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략>
# Week 11 샘플 코드: WK_11_JavaFxAndHibernate (로그인 + Hibernate + 백그라운드 Task)

## Example: GuiceModule (ExecutorService thread pool)

```java
public class GuiceModule extends AbstractModule {

    @Override
    protected void configure() {
        bind(IUserRepository.class).to(UserRepositoryImpl.class).in(Singleton.class);
        bind(IStudentRepository.class).to(StudentRepositoryImpl.class).in(Singleton.class);
        bind(IStudentService.class).to(StudentServiceImpl.class).in(Singleton.class);
        bind(IUserService.class).to(UserServiceImpl.class).in(Singleton.class);
        bind(INavigationService.class).to(NavigationServiceImpl.class).in(Singleton.class);
    }

    @Provides
    @Singleton
    public SessionFactory providesSessionFactory() {
        return HibernateUtil.buildSessionFactory();
    }

    // TODO: Add @Provides @Singleton method returning ExecutorService using Executors.newFixedThreadPool(4)
    @Provides
    @Singleton
    public ExecutorService providesExecutorService() {
        return Executors.newFixedThreadPool(4);
    }
}
```

## Example: User entity (Serializable + JPA)

```java
@Entity
@Table(name = "users", uniqueConstraints = {@UniqueConstraint(columnNames = {"username"})})
public class User implements Serializable {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String username;

    @Column(length = 100, nullable = false)
    private String password;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public User() {}

    public User(String username, String password, LocalDateTime createdAt) {
        this.username = username;
        this.password = password;
        this.createdAt = createdAt;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public LocalDateTime getCreated_at() {
        return createdAt;
    }

    public void setCreated_at(LocalDateTime created_at) {
        this.createdAt = created_at;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        User user = (User) o;
        return id != null && Objects.equals(id, user.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "User{id=" + id + ", username='" + username + "', createdAt=" + createdAt + "}";
    }
}
```

## Example: UserRepositoryImpl (HQL with a parameter)

```java
@Singleton
public class UserRepositoryImpl implements IUserRepository {

    private static final Logger logger = AppLogger.getLogger(UserRepositoryImpl.class);
    private final SessionFactory sessionFactory;

    @Inject
    public UserRepositoryImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    @Override
    public User save(User user) {
        Transaction tx = null;
        try (Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.saveOrUpdate(user);
            tx.commit();
            return user;
        } catch (Exception ex) {
            if (tx != null) tx.rollback();
            logger.log(Level.SEVERE, "Error saving user: " + user.getUsername(), ex);
            throw ex;
        }
    }

    @Override
    public Optional<User> findById(Long id) {
        try (Session session = sessionFactory.openSession()) {
            return Optional.ofNullable(session.get(User.class, id));
        }
    }

    @Override
    public Optional<User> findByUsername(String username) {
        try (Session session = sessionFactory.openSession()) {
            var q = session.createQuery("FROM User u WHERE LOWER(u.username) = LOWER(:username)", User.class);
            q.setParameter("username", username);
            return q.uniqueResultOptional();
        }
    }

    @Override
    public boolean existsByUsername(String username) {
        return findByUsername(username).isPresent();
    }

    @Override
    public void delete(User user) {
        Transaction tx = null;
        try (Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.delete(user);
            tx.commit();
        } catch (Exception ex) {
            if (tx != null) tx.rollback();
            throw ex;
        }
    }

    @Override
    public List<User> findAll() {
        try (Session session = sessionFactory.openSession()) {
            return session.createQuery("FROM User", User.class).list();
        }
    }
}
```

## Example: UserServiceImpl (validation + BCrypt)

```java
@Singleton
public class UserServiceImpl implements IUserService {

    private static final Logger logger = AppLogger.getLogger(UserServiceImpl.class);
    private final IUserRepository userRepository;

    @Inject
    public UserServiceImpl(IUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public User register(String username, String rawPassword) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username cannot be null or blank");
        }
        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("Password cannot be null or blank");
        }
        if (rawPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }

        String cleanUsername = username.trim();
        if (userRepository.existsByUsername(cleanUsername)) {
            throw new IllegalArgumentException("Username '" + cleanUsername + "' already exists");
        }

        String hashed = BCrypt.hashpw(rawPassword, BCrypt.gensalt());

        User user = new User();
        user.setUsername(cleanUsername);
        user.setPassword(hashed);
        user.setCreated_at(LocalDateTime.now());

        User saved = userRepository.save(user);
        logger.info("Registered new user: '" + cleanUsername + "'");
        return saved;
    }

    @Override
    public Optional<User> authenticate(String username, String rawPassword) {
        if (username == null || username.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            return Optional.empty();
        }

        String cleanUsername = username.trim();
        Optional<User> userOpt = userRepository.findByUsername(cleanUsername);
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        User u = userOpt.get();
        if (BCrypt.checkpw(rawPassword, u.getPassword())) {
            logger.info("Authenticated user: '" + cleanUsername + "'");
            return Optional.of(u);
        }
        return Optional.empty();
    }

    @Override
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
}
```

## Example: NavigationServiceImpl (Platform.runLater)

```java
public class NavigationServiceImpl implements INavigationService {

    private static final Logger logger = AppLogger.getLogger(NavigationServiceImpl.class);
    private static final double SCREEN_USAGE_PERCENTAGE = 0.90;

    private final Injector injector;
    private Stage primaryStage;

    @Inject
    public NavigationServiceImpl(Injector injector) {
        this.injector = injector;
    }

    @Override
    public void setStage(Stage stage) {
        this.primaryStage = stage;
    }

    @Override
    public void navigateTo(String fxmlPath) {
        navigateTo(fxmlPath, controller -> {});
    }

    @Override
    public void navigateTo(String fxmlPath, Consumer<Object> controllerInitializer) {
        if (primaryStage == null) {
            throw new IllegalStateException("Primary Stage is null. Call setStage() first.");
        }

        Platform.runLater(() -> {
            try {
                logger.info("Navigating to FXML view: " + fxmlPath);
                URL url = getClass().getResource(fxmlPath);
                if (url == null) {
                    throw new IllegalArgumentException("FXML resource not found: " + fxmlPath);
                }

                FXMLLoader loader = new FXMLLoader(url);
                loader.setControllerFactory(injector::getInstance);

                Parent root = loader.load();
                Object controller = loader.getController();

                if (controllerInitializer != null) {
                    try {
                        controllerInitializer.accept(controller);
                    } catch (Exception e) {
                        logger.log(Level.WARNING, "Controller initializer failed", e);
                    }
                }

                if (controller instanceof StageAware) {
                    ((StageAware) controller).setStage(primaryStage);
                }

                if (primaryStage.getScene() == null) {
                    primaryStage.setScene(new Scene(root));
                } else {
                    primaryStage.getScene().setRoot(root);
                }

                applyNinetyPercentScreenBounds(primaryStage);
            } catch (Exception e) {
                logger.log(Level.SEVERE, "Failed to navigate to view: " + fxmlPath, e);
            }
        });
    }

    private void applyNinetyPercentScreenBounds(Stage stage) {
        Rectangle2D visualBounds = Screen.getPrimary().getVisualBounds();
        double targetWidth = visualBounds.getWidth() * SCREEN_USAGE_PERCENTAGE;
        double targetHeight = visualBounds.getHeight() * SCREEN_USAGE_PERCENTAGE;

        stage.setWidth(targetWidth);
        stage.setHeight(targetHeight);
        stage.setX(visualBounds.getMinX() + (visualBounds.getWidth() - targetWidth) / 2.0);
        stage.setY(visualBounds.getMinY() + (visualBounds.getHeight() - targetHeight) / 2.0);
    }
}
```

## Example: LoginController (Task on a background thread)

```java
public class LoginController implements StageAware {

    private static final Logger logger = Logger.getLogger(LoginController.class.getName());
    @FXML private Button loginButton;
    @FXML private Label messageLabel;
    @FXML private PasswordField passwordField;
    @FXML private Button showRegisterButton;
    @FXML private TextField usernameField;

    private final IUserService userService;
    private final INavigationService navigationService;
    private final ExecutorService executorService;
    private Stage stage;

    @Inject
    public LoginController(IUserService userService,
                           INavigationService navigationService,
                           ExecutorService executorService) {
        this.userService = userService;
        this.navigationService = navigationService;
        this.executorService = executorService;
    }

    @FXML
    void onLogin(ActionEvent event) {
        clearMessage();

        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username == null || username.isBlank()) {
            setMessage("Please enter your username");
            return;
        }
        if (password == null || password.isBlank()) {
            setMessage("Please enter your password");
            return;
        }
        // TODO:
        // 1. Disable controls via setControlsDisabled(true)
        // 2. Create Task<Optional<User>> calling userService.authenticate(username.trim(), password)
        // 3. On succeeded: navigate to student-view.fxml if present, else setMessage("Invalid Username or Password")
        // 4. On failed: display error message and re-enable controls
        // 5. Submit task to executorService

        setControlsDisabled(true);

        Task<Optional<User>> authTask = new Task<>() {
            @Override
            protected Optional<User> call() {
                return userService.authenticate(username.trim(), password);
            }
        };

        authTask.setOnSucceeded(e -> {
            Optional<User> userOpt = authTask.getValue();
            if (userOpt.isPresent()) {
                logger.info("Login successful for '" + username.trim() + "'.");
                if (stage != null) {
                    stage.setTitle("Student Management System - Logged in as " + userOpt.get().getUsername());
                }
                navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/student-view.fxml");
            } else {
                setMessage("Invalid Username or Password");
            }
            setControlsDisabled(false);
        });

        authTask.setOnFailed(e -> {
            Throwable ex = authTask.getException();
            logger.log(Level.SEVERE, "Login task failed", ex);
            setMessage("Login Failed: " + (ex != null ? ex.getMessage() : "unknown error"));
            setControlsDisabled(false);
        });

        executorService.submit(authTask);
    }

    @FXML
    void onShowRegister(ActionEvent event) {
        clearMessage();
        if (stage != null) {
            stage.setTitle("Create New User Account");
        }
        navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/register-view.fxml");
    }

    @Override
    public void setStage(Stage stage) {
        this.stage = stage;
    }

    private void setControlsDisabled(boolean disabled) {
        Platform.runLater(() -> {
            loginButton.setDisable(disabled);
            showRegisterButton.setDisable(disabled);
            usernameField.setDisable(disabled);
            passwordField.setDisable(disabled);
        });
    }

    private void setMessage(String text) {
        Platform.runLater(() -> messageLabel.setText(text));
    }

    private void clearMessage() {
        setMessage("");
    }
}
```

## Example: HelloApplication (shut down the executor)

```java
public class HelloApplication extends Application {

    private static final Logger logger = AppLogger.getLogger(HelloApplication.class);
    private Injector injector;
    private Stage primaryStage;
    private ExecutorService executor;

    @Override
    public void init() {
        AppLogger.init();
        injector = Guice.createInjector(new GuiceModule());
        // TODO: Retrieve ExecutorService from injector so stop() can shut it down gracefully
        executor = injector.getInstance(ExecutorService.class);
    }

    @Override
    public void start(Stage stage) {
        this.primaryStage = stage;

        Rectangle2D visualBounds = Screen.getPrimary().getVisualBounds();
        stage.setWidth(visualBounds.getWidth() * 0.90);
        stage.setHeight(visualBounds.getHeight() * 0.90);
        stage.centerOnScreen();

        INavigationService navigationService = injector.getInstance(INavigationService.class);
        navigationService.setStage(primaryStage);
        navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/login-view.fxml");

        stage.setTitle("Student Management System - Application Login");
        stage.show();
    }

    @Override
    public void stop() {
        logger.info("Application stopping...");
        try {
            if (executor != null) {
                executor.shutdown();
                if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                    executor.shutdownNow();
                }
            }
        } catch (InterruptedException e) {
            logger.log(Level.WARNING, "Interrupted during ExecutorService shutdown", e);
            if (executor != null) {
                executor.shutdownNow();
            }
            Thread.currentThread().interrupt();
        } finally {
            HibernateUtil.shutdown();
            AppLogger.shutdown();
            Platform.exit();
        }
    }

    public Injector getInjector() {
        return injector;
    }
}
```
