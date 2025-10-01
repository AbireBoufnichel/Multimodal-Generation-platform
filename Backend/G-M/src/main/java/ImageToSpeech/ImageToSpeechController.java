package ImageToSpeech;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import TextToSpeech.TtsService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/image-to-speech")
public class ImageToSpeechController {

    private final ImageToSpeechService imageToSpeechService;
    private final TtsService textToSpeechService;

    public ImageToSpeechController(ImageToSpeechService imageToSpeechService,
                                   TtsService textToSpeechService) {
        this.imageToSpeechService = imageToSpeechService;
        this.textToSpeechService = textToSpeechService;
    }

    @PostMapping
    public ResponseEntity<byte[]> handleImageToSpeech(@RequestParam("file") MultipartFile file) {
        try {
            String description = imageToSpeechService.extractDescription(file);

            String outputPath = textToSpeechService.generateSpeech(description);

            Path path = Paths.get(outputPath);
            byte[] audioBytes = Files.readAllBytes(path);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=output.wav")
                    .contentType(MediaType.valueOf("audio/wav")) 
                    .body(audioBytes);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}
