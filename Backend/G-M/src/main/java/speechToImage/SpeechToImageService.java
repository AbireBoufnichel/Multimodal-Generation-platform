package speechToImage;

import TextToImage.HuggingFaceImageService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class SpeechToImageService {

    private final RestTemplate restTemplate;
    private final HuggingFaceImageService huggingFaceImageService;

    public SpeechToImageService(RestTemplate restTemplate,
                                HuggingFaceImageService huggingFaceImageService) {
        this.restTemplate = restTemplate;
        this.huggingFaceImageService = huggingFaceImageService;
    }

    public byte[] convertSpeechToImage(MultipartFile audioFile) throws IOException {
        String sttUrl = "http://localhost:8000/transcribe"; 

        org.springframework.util.LinkedMultiValueMap<String, Object> body = new org.springframework.util.LinkedMultiValueMap<>();
        body.add("file", new org.springframework.core.io.ByteArrayResource(audioFile.getBytes()) {
            @Override
            public String getFilename() {
                return audioFile.getOriginalFilename();
            }
        });

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.MULTIPART_FORM_DATA);

        org.springframework.http.HttpEntity<org.springframework.util.MultiValueMap<String, Object>> requestEntity =
                new org.springframework.http.HttpEntity<>(body, headers);

        Map response = restTemplate.postForObject(sttUrl, requestEntity, Map.class);

        String transcription = (String) response.get("text");
        if (transcription == null) {
            throw new RuntimeException("Failed to transcribe audio");
        }

        return huggingFaceImageService.generateImage(transcription);
    }
}

