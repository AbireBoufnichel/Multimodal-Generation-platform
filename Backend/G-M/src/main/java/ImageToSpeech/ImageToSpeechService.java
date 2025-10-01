package ImageToSpeech;

import ImageToText.ImageCaptionService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageToSpeechService {

    private final ImageCaptionService imageCaptionService;

    public ImageToSpeechService(ImageCaptionService imageCaptionService) {
        this.imageCaptionService = imageCaptionService;
    }

    public String extractDescription(MultipartFile image) throws Exception {
        return imageCaptionService.generateCaption(image);
    }
}
