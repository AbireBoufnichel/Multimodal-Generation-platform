package ImageToText;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@CrossOrigin(origins = "http://localhost:5173") 
@RestController
@RequestMapping("/api/caption")
public class ImageCaptionController {

    private final ImageCaptionService imageCaptionService;

    public ImageCaptionController(ImageCaptionService imageCaptionService) {
        this.imageCaptionService = imageCaptionService;
    }

    @PostMapping
    public ResponseEntity<String> captionImage(@RequestParam("file") MultipartFile file) throws IOException {
        String caption = imageCaptionService.generateCaption(file);
        return ResponseEntity.ok(caption);
    }
}
