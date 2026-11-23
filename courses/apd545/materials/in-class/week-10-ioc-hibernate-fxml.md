Source: <APD545 Week 10 교수님 샘플 코드 WK_10_IOC_Hibernate_FXML (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략>
# Week 10 샘플 코드: WK_10_IOC_Hibernate_FXML (Hibernate + SQLite + 화면 4개)

## Example: Student entity (JPA annotations)

```java
// TODO: Annotate this class as a JPA @Entity mapped to @Table(name = "students")
@Entity
@Table (name = "students")
public class Student {

    // TODO: Annotate id with @Id and @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id //Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO: Annotate fields with @Column
    @Column (nullable = false, length = 150)
    private String name;
    @Column  (nullable = false, unique = true, length = 200)
    private String email;
    @Column
    private Integer age;

    public Student() {}

    public Student(String name, String email, Integer age) {
        this.name = name;
        this.email = email;
        this.age = age;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    @Override
    public String toString() {
        return "Student{id=" + id + ", name='" + name + "', email='" + email + "', age=" + age + "}";
    }
}
```

## Example: HibernateUtil (SessionFactory)

```java
public final class HibernateUtil {

    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);
    private static SessionFactory sessionFactory;

    private HibernateUtil() {}

    public static synchronized SessionFactory buildSessionFactory() {
        // TODO: Configure SQLite JDBC properties, register Student.class, and build SessionFactory
        if(sessionFactory != null) {
            return sessionFactory;
        }
        try{
            logger.info("Building Hibernate SessionFactory for SQLite (students.db)...");

            Properties properties = new Properties();
            properties.put("hibernate.connection.driver_class", "org.sqlite.JDBC");
            properties.put("hibernate.connection.url", "jdbc:sqlite:students.db");
            properties.put("hibernate.dialect", "org.hibernate.dialect.SQLiteDialect");//tells how the sql should behave in manner of database like how to do AUTOINCREMENT etc.
            properties.put("hibernate.hbm2ddl.auto", "update");
            properties.put("hibernate.show_sql", "true");
            properties.put("hibernate.format_sql", "true");

            Configuration configuration = new Configuration();
            configuration.setProperties(properties);
            configuration.addAnnotatedClass(Student.class);

            sessionFactory = configuration.buildSessionFactory();
            logger.info("Hibernate SessionFactory created.");

            return sessionFactory;
        }catch(Exception e) {
            logger.log(Level.SEVERE, "Failed to create SessionFactory", e);
            throw new ExceptionInInitializerError(e);
        }
    }

    public static synchronized void shutdown() {
        // TODO: Close sessionFactory if not null
        if(sessionFactory != null) {
            logger.info("Shutting down Hibernate SessionFactory.");
            sessionFactory.close();
            sessionFactory = null;
        }
    }
}
```

## Example: StudentRepository interface

```java
public interface StudentRepository {
    Student save(Student student);
    List<Student> findAll();
    Optional<Student> findById(Long id);
    Student update(Student student);
    boolean deleteById(Long id);
}
```

## Example: HibernateStudentRepository (Session, Transaction, HQL)

```java
@Singleton
public class HibernateStudentRepository implements StudentRepository {

    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);
    private final SessionFactory sessionFactory;

    // TODO: Inject SessionFactory via @Inject constructor
    @Inject
    public HibernateStudentRepository(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    @Override
    public Student save(Student student) {
        // TODO: Open Session, beginTransaction, session.save(student), tx.commit()
        Transaction tx = null;
        try(Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.save(student);
            tx.commit();
            logger.info("Saved student " + student);
            return student;
        }catch(Exception e) {
            if(tx != null) {
                tx.rollback();
            }
            logger.log(Level.SEVERE, "Error saving student " + student, e);
            throw e;
        }
    }

    @Override
    public List<Student> findAll() {
        // TODO: Open Session and query HQL "FROM Student"
        try(Session session = sessionFactory.openSession()) {
            List<Student> students = session.createQuery("FROM Student s ORDER By s.id ASC",
                                                Student.class).list();
            logger.info("Loaded " + students.size() + " student(s)");
            return students;

        }catch(Exception e) {
            logger.log(Level.SEVERE, "Error loading students", e);
            throw e;
        }
    }

    @Override
    public Optional<Student> findById(Long id) {
        // TODO: Open Session and fetch by primary key using session.get(Student.class, id)
        try(Session session = sessionFactory.openSession()) {
            Student student = session.get(Student.class, id);
            logger.info("Find Student ID = "+id+ " -> " + (student != null ? "FOUND" : "NOT FOUND"));
            return Optional.ofNullable(student);
        }catch(Exception e) {
            logger.log(Level.SEVERE, "Error finding student with id = " + id, e);
            throw e;
        }
    }

    @Override
    public Student update(Student student) {
        // TODO: Open Session, beginTransaction, session.update(student), tx.commit()
        Transaction tx = null;
        try(Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.update(student);
            tx.commit();
            logger.info("Updated student " + student);
            return student;
        }catch(Exception e) {
            if(tx != null) {
                tx.rollback();
            }
            logger.log(Level.SEVERE, "Error updating student " + student, e);
            throw e;
        }
    }

    @Override
    public boolean deleteById(Long id) {
        // TODO: Open Session, beginTransaction, find by id, session.delete(existing), tx.commit()
        Transaction tx = null;
        try(Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            Student existingStudent = session.get(Student.class, id);
            if(existingStudent == null) { return false; }
            session.delete(existingStudent);
            tx.commit();
            logger.info("Deleted student " + id);
            return true;
        }catch(Exception e) {
            if(tx != null) {
                tx.rollback();
            }
            logger.log(Level.SEVERE, "Error deleting student with id = " + id, e);
            throw e;
        }
    }
}
```

## Example: AppModule (toInstance and @Provides SessionFactory)

```java
public class AppModule extends AbstractModule {

    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);
    private final Stage stage;

    public AppModule(Stage stage) {
        this.stage = stage;
    }

    @Override
    protected void configure() {
        // TODO: Bind Stage.class to instance, SceneRepository to InMemorySceneRepository,
        //       and StudentRepository to HibernateStudentRepository
        logger.info("Configuring Guice DI Bindings.");
        bind(Stage.class).toInstance(stage);
        bind(SceneRepository.class).to(InMemorySceneRepository.class).in(Singleton.class);
        bind(StudentRepository.class).to(HibernateStudentRepository.class).in(Singleton.class);
    }

    // TODO: Add @Provides @Singleton method returning SessionFactory
    @Provides
    @Singleton
    public SessionFactory provideSessionFactory() {
        return HibernateUtil.buildSessionFactory();
    }
}
```

## Example: SceneRepository and SceneName

```java
@Singleton
public class InMemorySceneRepository implements SceneRepository {

    // TODO: Store scenes in a Map<SceneName, Scene> and implement getScene / addScene
    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);
    private final Map<SceneName, Scene> scenes = new EnumMap<>(SceneName.class);

    @Override
    public Scene getScene(SceneName name) {

        logger.info("Switching scene " + name);
        return scenes.get(name);
    }

    @Override
    public void addScene(SceneName name, Scene scene) {

        scenes.put(name, scene);
        logger.info("Registering scene " + name);
    }
}
```

## Example: HelloApplication (init, start, stop)

```java
public class HelloApplication extends Application {

    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);

    @Override
    public void init() {
        // TODO: Initialize AppLogger
        AppLogger.init();
        logger.info("Application Initializing.....");
    }

    @Override
    public void start(Stage stage) throws IOException {
        // TODO:
        // 1. Create Guice Injector with AppModule(stage)
        // 2. Get SceneRepository from injector
        // 3. Load all 4 FXML views using FXMLLoader + loader.setControllerFactory(injector::getInstance)
        // 4. Show SceneName.MAIN at 90% screen size using ScreenSizeUtil
        Injector injector = Guice.createInjector(new AppModule(stage));
        SceneRepository sceneRepository = injector.getInstance(SceneRepository.class);

        sceneRepository.addScene(SceneName.MAIN, loadScene(injector, "main-view.fxml"));
        sceneRepository.addScene(SceneName.SCENE1, loadScene(injector, "view-one.fxml"));
        sceneRepository.addScene(SceneName.SCENE2, loadScene(injector, "view-two.fxml"));
        sceneRepository.addScene(SceneName.SCENE3, loadScene(injector, "view-three.fxml"));

        stage.setTitle("Student Managemenet System");
        ScreenSizeUtil.applySceneWithNinetyPercentScreen(stage, sceneRepository.getScene(SceneName.MAIN));
        stage.show();
    }

    private Scene loadScene(Injector injector, String fxmlFile) throws IOException {

        FXMLLoader fxmlLoader = new FXMLLoader(getClass().getResource(fxmlFile));
        fxmlLoader.setControllerFactory(injector::getInstance);
        return new Scene(fxmlLoader.load());
    }

    @Override
    public void stop() {
        // TODO: Shut down HibernateUtil and AppLogger
        logger.info("Application Stopping.....");
        HibernateUtil.shutdown();
        AppLogger.shutdown();
    }
}
```

## Example: ViewOneController (validate and save)

```java
public class ViewOneController {

    private static final Logger logger = AppLogger.getLogger(InMemorySceneRepository.class);

    private final Stage stage;
    private final SceneRepository sceneRepository;
    private final StudentRepository studentRepository;

    @FXML private TextField txtName;
    @FXML private TextField txtEmail;
    @FXML private TextField txtAge;
    @FXML private Label lblMessage;

    @Inject
    public ViewOneController(Stage stage,
                             SceneRepository sceneRepository,
                             StudentRepository studentRepository) {
        this.stage = stage;
        this.sceneRepository = sceneRepository;
        this.studentRepository = studentRepository;
    }

    @FXML
    private void handleSaveStudent() {
        String name = txtName.getText() != null ? txtName.getText().trim() : "";
        String email = txtEmail.getText() != null ? txtEmail.getText().trim() : "";
        String ageText = txtAge.getText() != null ? txtAge.getText().trim() : "";

        if (name.isEmpty() || email.isEmpty() || ageText.isEmpty()) {
            lblMessage.setText("All fields are required.");
            return;
        }

        int age;
        try {
            age = Integer.parseInt(ageText);
            if(age < 0 || age > 100) {
                lblMessage.setText("Age must be between 0 and 100.");
                return;
            }
        } catch (NumberFormatException ex) {
            lblMessage.setText("Age must be a valid number.");
            return;
        }

        // TODO: Create Student entity, call studentRepository.save(student), and display generated ID
        try{
                Student student = new Student(name, email.toLowerCase(), age);
                studentRepository.save(student);
                lblMessage.setText("Student has been saved successfully.");
                txtName.clear();
                txtEmail.clear();
                txtAge.clear();
        }catch(Exception ex){
            logger.log(Level.WARNING, "Failed to save student", ex);
            lblMessage.setText("Database Error : Email may already exist.");
        }
    }

    @FXML
    private void handleClearForm() {
        txtName.clear();
        txtEmail.clear();
        txtAge.clear();
        lblMessage.setText("");
    }

    @FXML
    private void handleBack() {
        lblMessage.setText("");
        ScreenSizeUtil.applySceneWithNinetyPercentScreen(stage, sceneRepository.getScene(SceneName.MAIN));
    }

    @FXML
    private void handleClose() {
        stage.close();
    }
}
```
