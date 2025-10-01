package TextToSpeech;

import java.nio.file.Paths;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/tts")
public class TtsController {

    private final TtsService ttsService;

    public TtsController(TtsService ttsService) {
        this.ttsService = ttsService;
    }

    @GetMapping("/speak")
    public ResponseEntity<String> speak(@RequestParam String text) {
        String audioPath = ttsService.generateSpeech(text);
        String filename = Paths.get(audioPath).getFileName().toString();
        String fileUrl = "http://localhost:8081/audio/" + filename;
        return ResponseEntity.ok(fileUrl);
        }
}
