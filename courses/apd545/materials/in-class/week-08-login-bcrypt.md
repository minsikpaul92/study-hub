Source: <APD545 Week 8 교수님 샘플 코드 WK_8_loginUsingBcrypt (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략>
# Week 8 샘플 코드: WK_8_loginUsingBcrypt (BCrypt 해시 로그인 + 역할별 화면)

## Example: User model (hash, never the plain password)

```java

public class User {
    private final String username;
    private final String passwordHash; // We store the hash, NEVER the plain password
    private final String role; // "ADMIN" or "CLIENT"

    public User(String username, String passwordHash, String role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
}
```

## Example: UserRepository (in-memory HashMap)

```java


public class UserRepository {
    private final Map<String, User> users = new HashMap<>();

    public void save(User user) {
        users.put(user.getUsername(), user);
    }

    public User findByUsername(String username) {
        return users.get(username);
    }
}
```

## Example: AuthService (BCrypt hashpw and checkpw)

```java


public class AuthService {
    private final UserRepository repo;

    @Inject
    public AuthService(UserRepository repo) {
        this.repo = repo;
    }

    public boolean register(String username, String plainPassword) {
        // TODO: Check if user already exists
        // TODO: Hash password using BCrypt.hashpw() and BCrypt.gensalt()
        // TODO: Assign role (e.g., ADMIN if username starts with "admin", else CLIENT)
        // TODO: Save new User to repository
        if(repo.findByUsername(username) != null) {return false;}
        String hash = BCrypt.hashpw(plainPassword, BCrypt.gensalt());
        String role = username.toLowerCase().startsWith("admin") ? "admin" : "client";

        repo.save(new User(username, hash, role));
        System.out.println("Registered User: " + username + " hashedPassword = " + hash);
        return true;
    }

    public User loginUser(String username, String plainPassword) {
        // TODO: Find user in repository by username
        // TODO: If found, verify password using BCrypt.checkpw()
        // TODO: Return the User object if valid, otherwise return null
        User user = repo.findByUsername(username);
        if(user!=null && BCrypt.checkpw(plainPassword, user.getPasswordHash())){
            return user;
        }
        return null;
    }
}
```

## Example: AppModule

```java


/**
 * Configures Guice dependency injection bindings.
 */
public class AppModule extends AbstractModule {
    @Override
    protected void configure() {
        //TODO: Bind User with Its Repository
        bind(UserRepository.class).asEagerSingleton();
    }
}
```

## Example: SceneManager (switchScene with a Consumer)

```java



/**
 * Utility class to handle scene switching.
 * Keeps navigation logic centralized.
 */
public class SceneManager {

    private final Stage stage;
    private final Injector injector;

    public SceneManager(Stage stage, Injector injector) {
        this.stage = stage;
        this.injector = injector;
    }

    /**
     * Switches the active scene and optionally passes data to the new controller.
     *
     * @param fxmlPath The path to the view to load
     * @param controllerConsumer A lambda to execute methods on the loaded controller (e.g., passing a User object)
     */
    public void switchScene(String fxmlPath, Consumer<Object> controllerConsumer) {
        try {
            // TODO: 1. Call FXMLLoaderHelper to load the FXML and retrieve the FXMLLoadResult

            // TODO: 2. Validate the result is not null

            // TODO: 3. If a controllerConsumer was provided, accept the controller from the result

            // TODO: 4. Set the loaded root into a new Scene on the primary Stage

            // TODO: 5. Call stage.show() to render the new scene

            FXMLLoadResult result = FXMLLoaderHelper.loadWithSceneManagerAndController(fxmlPath,
                    injector, this);
            if(result == null) {throw new IllegalStateException("FXML loader returned null for " + fxmlPath);}

            if(controllerConsumer != null) {
                controllerConsumer.accept(result.controller);
            }

            stage.setScene(new Scene(result.root));
            stage.show();

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
```

## Example: AuthController

```java


/**
 * Handles login and registration actions.
 * Implements SceneManagerAware to receive the SceneManager for navigation.
 */
public class AuthController implements SceneManagerAware {

    @FXML private TextField usernameField;
    @FXML private PasswordField passwordField;
    @FXML private Text message;

    private final AuthService authService;
    private SceneManager sceneManager;

    @Inject
    public AuthController(AuthService authService) {
        this.authService = authService;
    }


    // TODO: Create a constructor and use @Inject to receive the AuthService from Guice

    @Override
    public void setSceneManager(SceneManager sceneManager) {
        // TODO: Assign the injected sceneManager to the class field
        this.sceneManager = sceneManager;
    }

    @FXML
    public void initialize() {
        // Optional: Print a debug statement to show students when JavaFX calls initialize()
    }

    @FXML
    private void goToRegister() {
        // TODO: Use the sceneManager to switch to the register-view.fxml
        if(sceneManager != null) {
            sceneManager.switchScene("/ca/senecacollege/application/wk_8_loginusingbcrypt/register-view.fxml",null);
        }
    }

    @FXML
    private void goToLogin() {
        // TODO: Use the sceneManager to switch to the login-view.fxml
        if(sceneManager != null) {
            sceneManager.switchScene("/ca/senecacollege/application/wk_8_loginusingbcrypt/login-view.fxml",null);
        }
    }

    @FXML
    private void handleRegister() {
        // TODO: 1. Call authService.register() with the text from the input fields
        // TODO: 2. Update the 'message' text based on whether registration succeeded or failed
        boolean success = authService.register(usernameField.getText(), passwordField.getText());
        message.setText(success ? "Register successfully" : "Register failed/ User already exists");
    }

    @FXML
    private void handleLogin() {
        // TODO: 1. Call authService.loginUser() with the text from the input fields
        // TODO: 2. If the returned user is null, show an "Invalid credentials" message
        // TODO: 3. If successful, check the user's role ("ADMIN" or "CLIENT")
        // TODO: 4. Switch to the appropriate view (admin-view.fxml or client-view.fxml)
        //          and use the lambda callback to pass the User object to the new controller

        User user = authService.loginUser(usernameField.getText(), passwordField.getText());
        if(user != null) {
            message.setText("Login successfully");
            if(user.getRole().equals("admin")) {
                sceneManager.switchScene("/ca/senecacollege/application/wk_8_loginusingbcrypt/admin-view.fxml",
                        ctrl->((AdminController) ctrl).setUser(user));
            }
            else
            {
                sceneManager.switchScene("/ca/senecacollege/application/wk_8_loginusingbcrypt/client-view.fxml",
                        ctrl->((ClientController) ctrl).setUser(user));
            }
        }
        else {
            message.setText("Login failed/ Invalid Credentials");
        }
    }
}
```
