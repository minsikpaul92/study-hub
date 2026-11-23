Source: <APD545 Week 9 교수님 샘플 코드 WK_9_ReadAndWriteJSON (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략>
# Week 9 샘플 코드: WK_9_ReadAndWriteJSON (CSV + JSON 저장, Guice @Named)

## Project Structure

```text
src/main/java/ca/senecacollege/application/
  wk_9_readandwritejson/  HelloApplication.java, Launcher.java
  di/                     AppModule.java
  models/                 Student.java
  repositories/           IStudentRepository, FileStudentRepository (CSV), JsonStudentRepository (Jackson)
  services/               StudentService.java
  controllers/            StudentController.java
src/main/resources/.../student-view.fxml  (TableView + TextField 3개 + 버튼 7개)
pom.xml: javafx-controls, javafx-fxml 21.0.6, guice 7.0.0, jackson-databind 2.19.2
```

## Example: Student model

```java

public class Student {
    private String id;
    private String name;
    private int age;

    public Student() {
    }

    public Student(String id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }
}
```

## Example: IStudentRepository

```java



public interface IStudentRepository {

    List<Student> loadStudents(File file) throws Exception;
    void saveStudents(File file, List<Student> students) throws Exception;
}
```

## Example: FileStudentRepository (CSV with BufferedReader and BufferedWriter)

```java



public class FileStudentRepository implements IStudentRepository {

    @Override
    public List<Student> loadStudents(File file) {
        List<Student> students = new ArrayList<>();
        if(file == null) {return students;}

        try(BufferedReader br = new BufferedReader(new FileReader(file))) {
            String line;
            while((line = br.readLine())!= null){
                //Split the comma-separated values
                String[] split = line.split(",");
                if(split.length == 3){
                    students.add(new Student(split[0],split[1],Integer.parseInt(split[2])));
                }
            }
        }catch(IOException ex){ex.printStackTrace();}

        return students;
    }

    @Override
    public void saveStudents(File file, List<Student> students) {
        if(file == null) {return;}

        try(BufferedWriter bw = new BufferedWriter(new FileWriter(file))){

            for(Student s : students){
                //Manually construct the csv like format
                bw.write(s.getId()+","+s.getName()+","+s.getAge());
                bw.newLine();
            }
        }catch(IOException ex){ex.printStackTrace();}
    }
}
```

## Example: JsonStudentRepository (Jackson ObjectMapper)

```java



public class JsonStudentRepository implements IStudentRepository {
    //the core class in Jackson for reading/writting JSON
    private ObjectMapper mapper;
    public JsonStudentRepository() {
        mapper = new ObjectMapper();
        //Enable pretty printing so the JSON is readable in a text editor
        mapper.enable(SerializationFeature.INDENT_OUTPUT);
    }

    @Override
    public List<Student> loadStudents(File file) throws Exception{
        if(file == null || !file.exists()) {return new ArrayList<>();}

        return mapper.readValue(file, new TypeReference<List<Student>>() {});


    }

    @Override
    public void saveStudents(File file, List<Student> students) throws Exception {
        if(file== null) return;

        mapper.writeValue(file,students);
    }
}
```

## Example: AppModule (@Named bindings)

```java


public class AppModule extends AbstractModule {
    @Override
    protected void configure() {

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("csv"))
                .to(FileStudentRepository.class);

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("json"))
                .to(JsonStudentRepository.class);
    }
}
```

## Example: StudentService (validation + two repositories)

```java



public class StudentService {

    private IStudentRepository csvRepo;
    private IStudentRepository jsonRepo;

    @Inject
    public StudentService(@Named("csv")IStudentRepository csvRepo,
                          @Named("json")IStudentRepository jsonRepo) {
        this.csvRepo = csvRepo;
        this.jsonRepo = jsonRepo;
    }

    public void validateStudent(Student student) {
        if(student.getName() == null || student.getName().trim().isEmpty()){
            throw new IllegalArgumentException("Student name cannot be empty");
        }
        if(student.getAge() <16 || student.getAge() > 100){
            throw new IllegalArgumentException("Student age must be between 16 and 100");
        }
    }

    public void saveToCSV(File file, List<Student> students) throws Exception {
         csvRepo.saveStudents(file, students);
    }

    public List<Student> loadFromCSV(File file) throws Exception {
        return csvRepo.loadStudents(file);
    }

    public List<Student> loadFromJSON(File file) throws Exception {
        return jsonRepo.loadStudents(file);
    }

    public void saveToJSON(File file, List<Student> students) throws Exception {
        jsonRepo.saveStudents(file, students);
    }
}
```

## Example: StudentController

```java



public class StudentController {

    @FXML
    private TableColumn<Student, Integer> colAge;

    @FXML
    private TableColumn<Student, String> colId;

    @FXML
    private TableColumn<Student, String> colName;

    @FXML
    private TableView<Student> tableView;

    @FXML
    private TextField txtAge;

    @FXML
    private TextField txtId;

    @FXML
    private TextField txtName;

    private ObservableList<Student> studentList;
    private File currentFile;
    private final StudentService studentService;

    @Inject
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @FXML
    public void initialize() {
        studentList =  FXCollections.observableArrayList();
        tableView.setItems(studentList);

        colId.setCellValueFactory(
                data->new javafx.beans.property.SimpleStringProperty
                        (data.getValue().getId()));
        colName.setCellValueFactory(
                data->new javafx.beans.property.SimpleStringProperty
                        (data.getValue().getName()));

        colAge.setCellValueFactory(
                data -> new javafx.beans.property.SimpleIntegerProperty(
                        data.getValue().getAge()).asObject());

        tableView.getSelectionModel().selectedItemProperty().addListener((obs, oldVal, newVal) -> {

            if(newVal != null) {
                txtId.setText(newVal.getId());
                txtName.setText(newVal.getName());
                txtAge.setText(String.valueOf(newVal.getAge()));
            }else {
                clearFields();
            }
        });
    }

    @FXML
    void addStudent(ActionEvent event) {
        try{
            Student s = new  Student(txtId.getText(),
                                        txtName.getText(),
                                        Integer.parseInt(txtAge.getText()));

            studentService.validateStudent(s);
            studentList.add(s);
            clearFields();
            tableView.refresh();
        }catch (NumberFormatException e){showError("Age must be a valid Number");}
        catch (IllegalArgumentException e) {showError(e.getMessage());}

    }

    @FXML
    void deleteStudent(ActionEvent event) {

        Student selected = tableView.getSelectionModel().getSelectedItem();
        if(selected!=null){
            studentList.remove(selected);
        }
    }

    @FXML
    void loadStudentJSON(ActionEvent event) {
        try{
            File file = chooseFile("Open Student File (JSON)","*.json");
            if(file!=null){

                studentList.setAll(studentService.loadFromJSON(file));
                clearFields();
            }
        }catch (Exception e){showError("Error Loading JSON: " + e.getMessage());}
    }

    @FXML
    void loadStudents(ActionEvent event) {
        try{
            File file = chooseFile("Open Student File (CSV)","*.csv");
            if(file!=null){
                currentFile = file;
                studentList.setAll(studentService.loadFromCSV(file));
                clearFields();
            }
        }catch (Exception e){showError("Error Loading CSV: " + e.getMessage());}
    }

    @FXML
    void saveStudentJSON(ActionEvent event) {
        try{
            File file = chooseSaveFile("Save Student JSON File (Json)","*.json","student.json");
            if(file!=null){
                studentService.saveToJSON(file,studentList);

            }
        }catch (Exception e){showError("Error Saving JSON: " + e.getMessage());}
    }

    @FXML
    void saveStudents(ActionEvent event) {
        try{
            if(currentFile == null) {
                currentFile = chooseSaveFile("Save Student CSV File (CSV)", "*.csv", "student.csv");
            }
            if(currentFile!=null){
                studentService.saveToCSV(currentFile,studentList);

            }
        }catch (Exception e){showError("Error Saving CSV: " + e.getMessage());}
    }

    @FXML
    void updateStudent(ActionEvent event) {

        Student selected =  tableView.getSelectionModel().getSelectedItem();
        if(selected != null) {
            try{
                //create a temporary student to valideate the rules
                Student temp = new Student(txtId.getText(),txtName.getText(),Integer.parseInt(txtAge.getText()));
                studentService.validateStudent(temp);

                selected.setId(temp.getId());
                selected.setName(temp.getName());
                selected.setAge(temp.getAge());

                tableView.refresh();
                clearFields();
            }catch (NumberFormatException e){showError("Age must be a valid Number");}
            catch (IllegalArgumentException e) {showError(e.getMessage());}
        }
    }

    //Helper Functions

    private void clearFields(){
        txtId.clear();
        txtName.clear();
        txtAge.clear();
    }

    private void showError(String message){
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle("Input Error");
        alert.setContentText(message);
        alert.showAndWait();
    }

    private File chooseFile(String title, String extension){
        FileChooser fileChooser = new FileChooser();
        fileChooser.setTitle(title);
        fileChooser.getExtensionFilters().add(new FileChooser.ExtensionFilter(extension+" Files", extension));
        return fileChooser.showOpenDialog(tableView.getScene().getWindow());
    }

    private File chooseSaveFile(String title, String extension, String defaultName){
        FileChooser fileChooser = new FileChooser();
        fileChooser.setTitle(title);
        fileChooser.getExtensionFilters().add(new FileChooser.ExtensionFilter(extension+" Files", extension));
        fileChooser.setInitialFileName(defaultName);
        return fileChooser.showSaveDialog(tableView.getScene().getWindow());
    }
}
```

## Example: HelloApplication

```java
public class HelloApplication extends Application {
    @Override
    public void start(Stage stage) throws IOException {
        Injector injector = Guice.createInjector(new AppModule());

        FXMLLoader fxmlLoader = new FXMLLoader(HelloApplication.class.getResource("student-view.fxml"));
        fxmlLoader.setControllerFactory(injector::getInstance);

        Scene scene = new Scene(fxmlLoader.load());
        stage.setTitle("JavaDx CRUD with File Chooser, JSON, CSV and DI");
        stage.setScene(scene);
        stage.show();
    }
}
```

## Example: module-info.java

```java
module ca.senecacollege.application.wk_9_readandwritejson {
    requires javafx.controls;
    requires javafx.fxml;
    requires com.google.common;
    requires com.fasterxml.jackson.databind;
    requires com.google.guice;

    opens ca.senecacollege.application.wk_9_readandwritejson to javafx.fxml;
    exports ca.senecacollege.application.wk_9_readandwritejson;

    exports ca.senecacollege.application.controllers;
    opens ca.senecacollege.application.controllers to javafx.fxml;

    exports ca.senecacollege.application.repositories to com.google.guice;
    exports ca.senecacollege.application.services to com.google.guice;

    opens ca.senecacollege.application.models to com.fasterxml.jackson.databind;
}
```

## Example: student-view.fxml (buttons)

```xml
<Button onAction="#addStudent" prefHeight="30.0" prefWidth="120.0" text="Add" />
<Button onAction="#updateStudent" prefHeight="30.0" prefWidth="120.0" text="Update" />
<Button onAction="#deleteStudent" prefHeight="30.0" prefWidth="120.0" text="Delete" />
<Button onAction="#loadStudents" prefHeight="30.0" prefWidth="120.0" text="Load CSV" />
<Button onAction="#saveStudents" prefHeight="30.0" prefWidth="120.0" text="Save CSV" />
<Button mnemonicParsing="false" onAction="#saveStudentJSON" prefHeight="30.0" prefWidth="120.0" text="Save XML" />
<Button mnemonicParsing="false" onAction="#loadStudentJSON" prefHeight="30.0" prefWidth="120.0" text="Load XML" />
```
