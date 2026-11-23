Source: <APD545 Week 9 교수님 샘플 코드 WK_9_readwrite_DI_repo_XML (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략>
# Week 9 샘플 코드: WK_9_readwrite_DI_repo_XML (CSV + XML 저장, JAXB)

## Project Structure

```text
src/main/java/ca/senecacollege/application/
  wk_9_readwrite_di_repo/  HelloApplication.java, Launcher.java
  di/                      AppModule.java
  models/                  Student.java, StudentListWrapper.java
  repository/              IStudentRepository, FileStudentRepository (CSV), XmlStudentRepository (JAXB)
  services/                StudentService.java (이 버전에서는 안 씀)
  controllers/             StudentController.java
pom.xml: javafx 21.0.6, guice 7.0.0, jakarta.xml.bind-api 4.0.0, jaxb-runtime 4.0.4
```

## Example: Student model with JAXB annotations

```java

/*
* @XmlAccessorType(XmlAccessType.FIELD)
- Purpose: Controls how JAXB accesses your class’s data.
- Effect: Tells JAXB to use fields directly (instead of getters/setters) when reading/writing XML.
- Why it matters:
- With XmlAccessType.FIELD, JAXB looks at the actual member variables (private String id;) and maps them to XML.
- If you used XmlAccessType.PROPERTY, JAXB would instead look at public getters/setters.
- If you used XmlAccessType.NONE, nothing is automatically mapped unless you explicitly annotate each field.
* */
@XmlRootElement(name = "student")
@XmlAccessorType(XmlAccessType.FIELD)
public class Student {
    private String id;
    private String name;
    private int age;

    public Student(){}
    public Student(String id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    // Getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }


}
```

## Example: StudentListWrapper (XML root)

```java


@XmlRootElement(name = "students")
@XmlAccessorType(XmlAccessType.FIELD)
public class StudentListWrapper {
    @XmlElement(name = "student")
    private java.util.List<Student> students = new java.util.ArrayList<>();

    public StudentListWrapper() {}
    public StudentListWrapper(java.util.List<Student> students) {
        this.students = students;
    }

    public java.util.List<Student> getStudents() { return students; }
}
```

## Example: XmlStudentRepository (Marshaller and Unmarshaller)

```java



public class XmlStudentRepository implements IStudentRepository{
    @Override
    public List<Student> loadStudents(File file) throws Exception {
        JAXBContext context = JAXBContext.newInstance(StudentListWrapper.class, Student.class);
        Unmarshaller unmarshaller = context.createUnmarshaller();
        StudentListWrapper list = (StudentListWrapper) unmarshaller.unmarshal(file);
        return list.getStudents();
    }

    @Override
    public void saveStudents(File file, List<Student> students) throws Exception {
        JAXBContext context = JAXBContext.newInstance(StudentListWrapper.class, Student.class);
        Marshaller marshaller = context.createMarshaller();
        marshaller.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, true);
        marshaller.marshal(new StudentListWrapper(students), file);
    }


}
```

## Example: AppModule (csv and xml)

```java


public class AppModule extends AbstractModule {
    /*@Override
    protected void configure() {
        bind(IStudentRepository.class).to(FileStudentRepository.class);
        bind(StudentService.class);
    }*/

    //update configure so i can bind both repositories one with xml and one for csv
    @Override
    protected void configure() {
        bind(IStudentRepository.class)
                .annotatedWith(Names.named("csv"))
                .to(FileStudentRepository.class);

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("xml"))
                .to(XmlStudentRepository.class);
    }




}
```

## Example: StudentController (@Named constructor)

```java
public class StudentController {

    @FXML
    private TableColumn<Student, Integer> colAge;

    @FXML
    private TableColumn<Student, String> colId;

    @FXML
    private TableColumn<Student, String > colName;

    @FXML
    private TableView<Student> tableView;

    @FXML
    private TextField txtAge;

    @FXML
    private TextField txtId;

    @FXML
    private TextField txtName;

    private ObservableList<Student> studentList;
    //private final StudentService service;
    private File currentFile;
    private final IStudentRepository csvRepo;
    private final IStudentRepository xmlRepo;

    @Inject
    public StudentController(@Named("csv") IStudentRepository csvRepo,
                             @Named("xml") IStudentRepository xmlRepo) {
        this.csvRepo = csvRepo;
        this.xmlRepo = xmlRepo;
    }

    @FXML
    public void initialize() {
        studentList = FXCollections.observableArrayList();
        tableView.setItems(studentList);

        colId.setCellValueFactory(data -> new javafx.beans.property.SimpleStringProperty(data.getValue().getId()));
        colName.setCellValueFactory(data -> new javafx.beans.property.SimpleStringProperty(data.getValue().getName()));
        colAge.setCellValueFactory(data -> new javafx.beans.property.SimpleIntegerProperty(data.getValue().getAge()).asObject());
        // Selection listener -> populate text fields
        tableView.getSelectionModel().selectedItemProperty().addListener((obs, oldSel, newSel) -> {
            if (newSel != null) {
                txtId.setText(newSel.getId());
                txtName.setText(newSel.getName());
                txtAge.setText(String.valueOf(newSel.getAge()));
            } else {
                clearFields();
            }
        });


    }

    @FXML
    private void addStudent() {
        Student s = new Student(txtId.getText(), txtName.getText(), Integer.parseInt(txtAge.getText()));
        studentList.add(s);
        clearFields();
    }

    @FXML
    private void updateStudent() {
        Student selected = tableView.getSelectionModel().getSelectedItem();
        if (selected != null) {
            selected.setId(txtId.getText());
            selected.setName(txtName.getText());
            String ageText = txtAge.getText();
            if (ageText != null && !ageText.isEmpty()) {
                selected.setAge(Integer.parseInt(ageText));
            }
            tableView.refresh();
            clearFields();
        }
    }

    @FXML
    private void deleteStudent() {
        Student selected = tableView.getSelectionModel().getSelectedItem();
        if (selected != null) {
            studentList.remove(selected);
        }
    }



    @FXML
    void loadStudents(ActionEvent event) throws Exception {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Open Student File");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("CSV Files (*.csv)", "*.csv")
        );
        currentFile = chooser.showOpenDialog(getStage());
        if (currentFile != null) {
            studentList.setAll(csvRepo.loadStudents(currentFile));
        }
    }

    @FXML
    void saveStudents(ActionEvent event) throws Exception {
        if (currentFile == null) {
            FileChooser chooser = new FileChooser();
            chooser.setTitle("Save Student File");
            chooser.getExtensionFilters().add(
                    new FileChooser.ExtensionFilter("CSV Files (*.csv)", "*.csv")
            );
            currentFile = chooser.showSaveDialog(getStage());
        }
        if (currentFile != null) {
            csvRepo.saveStudents(currentFile, studentList);
        }
    }

    @FXML
    void loadStudentXML(ActionEvent event) {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Open Students XML File");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("XML Files (*.xml)", "*.xml")
        );

        File xmlFile = chooser.showOpenDialog(getStage());
        if (xmlFile != null) {
            try {
                IStudentRepository xmlRepo = new XmlStudentRepository();
                studentList.setAll(xmlRepo.loadStudents(xmlFile));
                clearFields();
            } catch (Exception e) {
                System.out.println("Error loading XML: " + e.getMessage());
            }
        }


    }

    @FXML
    void saveStudentXML(ActionEvent event) {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Save Students as XML");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("XML Files (*.xml)", "*.xml")
        );
        chooser.setInitialFileName("students.xml");

        File xmlFile = chooser.showSaveDialog(getStage());
        if (xmlFile != null) {
            try {
                // Use the XML repository directly
                IStudentRepository xmlRepo = new XmlStudentRepository();
                xmlRepo.saveStudents(xmlFile, studentList);
            } catch (Exception e) {
                System.out.println("Error saving XML: " + e.getMessage());
            }
        }


    }
    private void clearFields() {
        txtId.clear();
        txtName.clear();
        txtAge.clear();
    }

    private Stage getStage() {
        return (Stage) tableView.getScene().getWindow();
    }
}
```

## Example: module-info.java

```java
module ca.senecacollege.application.wk_9_readwrite_di_repo {
    requires javafx.controls;
    requires javafx.fxml;
    requires com.google.guice;
    requires jakarta.xml.bind;


    opens ca.senecacollege.application.wk_9_readwrite_di_repo to javafx.fxml;
    exports ca.senecacollege.application.wk_9_readwrite_di_repo;
    exports ca.senecacollege.application.controllers;
    opens ca.senecacollege.application.controllers to javafx.fxml;
    exports ca.senecacollege.application.repository to com.google.guice;
    exports ca.senecacollege.application.services to com.google.guice;

    // JAXB needs reflective access to model classes
    opens ca.senecacollege.application.models to jakarta.xml.bind;


}
```
