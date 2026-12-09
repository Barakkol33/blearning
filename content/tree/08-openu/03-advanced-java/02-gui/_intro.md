---
source: blearning/openu-cs/advanced-java/02-gui/_index.md
---
## Swing
```
JOptionPane.showMessageDialog(null, message, heading, JOptionPane.INFORMATION_MESSAGE); // Can be also JOptionPane.ERROR_MESSAGE
String input = JOptionPane.showInputDialog(message);
int userChoice = JOptionPane.showOptionDialog(
    null,
    "question",
    "header",
    JOptionPane.YES_NO_OPTION,
    JOptionPane.QUESTION_MESSAGE,
    null,
    null,
    null
);
userChoice == JOptionPane.NO_OPTION || userChoice == JOptionPane.YES_OPTION
```

## FXML
### Containers
HBox, VBox, Pane, BorderPane (split into sections), GridPane, BorderPane, TitledPane, 

### Views
ImageView, Label, Text
 - Node (mother class of radio button class) has setUserData(), getUserData() methods.
```
@FXML private Canvas canvas;
@FXML private Text text;
@FXML private TextField textfield;
@FXML private Slider slider;
@FXML private Button button;
@FXML private ListView<String> listview;
@FXML private GridPane gridpane;
@FXML private ChoiceBox<String> choicebox;
@FXML private RadioButton radiobutton;

Paint original; 
gc.getFill();
gc.setFill(paint); 
gc.getStroke(); 
gc.setStroke()

GraphicsContext gc = canvas.getGraphicsContext2D();
canvas.getWidth(), canvas.getHeight()
gc.clearRect(0, 0, canvas.getWidth(), canvas.getHeight());
gc.strokeText(string, x, y);
gc.fillRect(x, y, w, h);
gc.strokeLine(x1, y1, x2, y2);
gc.fillOval(x, y, w, h)

message.setText(userMessage);

radiobutton.setSelected(false);

new Circle(centerX, centerY, radius, fill) // Paint fill

// bind example:
textfield.textProperty().bind(field2.valueProperty().asString());

input.valueProperty().addListener(
     new ChangeListener<Number>(){
        public void changed(ObservableValue<? extends Number> observable, Number old, Number new){
            ….
        }
     }
); 

ObservableList<String> values = FXCollections.observableArrayList();
choicebox.setItems(values);
choicebox.setValue(values.get(0));
choicebox.valueProperty().addListener((observable, oldValue, newValue) -> {
choicebox.getValue()
});

appointmentsView.setCellFactory(TextFieldListCell.forListView());

listview.getSelectionModel().setSelectionMode(SelectionMode.MULTIPLE);
listview.getSelectionModel().setSelectionMode(SelectionMode.SINGLE);

listView.getSelectionModel().selectedItemProperty().addListener(
 new ChangeListener<String>(){
    public void changed(ObservableValue<? extends String> ov,
        String oldValue, String newValue){
        System.out.println(newValue);
    }
 }
); 

@FXML void buttonPressed(ActionEvent event) {
    String id = ((Button) event.getSource()).getId();
}
```
More:
- ToggleGroup
- FileChooser

### Background Task
```
syncThread = new Thread(new Task<Void>() {
    @Override
    protected Void call() {
        return null;
    }
});
syncThread.start();
```

### Main 
```
public class MyApp extends Application {
    @Override
    public void start(Stage stage) throws Exception {
        stage.setTitle("Title");
        stage.setScene(new Scene(FXMLLoader.load(getClass().getResource("Scene.fxml"))));
        stage.show();
    }

    public static void main(String[] args) {
        launch(args);
    }
}
```
