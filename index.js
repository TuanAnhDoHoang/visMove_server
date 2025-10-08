const axios = require('axios');
const express = require('express');
const cors = require('cors')

const app = express();
app.use(express.json())
app.use(cors())
const port = 3001;

const uml_text = `@startuml
actor User
participant SmartContract as "hello_world::hello Module"
participant HelloWorldObject as "HelloWorld Object"

User->>SmartContract: Call update_message(object, new_message)
SmartContract->>HelloWorldObject: Access object's current message
SmartContract->>SmartContract: Convert new_message (vector<u8>) to String
SmartContract->>HelloWorldObject: Update message field with new_message
HelloWorldObject-->>SmartContract: Object state updated
SmartContract-->>User: Confirmation (Transaction processed)
@enduml`;

app.get('/', async (req, res) => {
  try {
    const response = await axios.get("https://plantumlgen.pythonanywhere.com/generate_uml", {
      params: { uml_text: uml_text },
      responseType: "arraybuffer",
    });

    // Thiết lập header để trả về hình ảnh PNG
    res.set('Content-Type', 'image/png');
    // Gửi dữ liệu hình ảnh trực tiếp về client
    res.send(response.data);
  } catch (err) {
    console.error('Error generating UML image:', err);
    res.status(500).send('Error generating UML diagram');
  }
});

app.post('/generate_uml', async (req, res) => {
  try {
    // Get uml_text from request body, fallback to default_uml_text
    const uml_text = req.body.uml_text;

    // Validate uml_text
    if (!uml_text || typeof uml_text !== 'string' || uml_text.trim() === '') {
      return res.status(400).json({ error: 'uml_text is required and must be a non-empty string' });
    }

    // Call PlantUML API to generate image
    const response = await axios.get("https://plantumlgen.pythonanywhere.com/generate_uml", {
      params: { uml_text: uml_text },
      responseType: "arraybuffer",
    });

    // Set header to return PNG image
    res.set('Content-Type', 'image/png');
    // Send image data directly to client
    res.send(response.data);
  } catch (err) {
    console.error('Error generating UML image:', err);
    res.status(500).json({ error: 'Error generating UML diagram' });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

