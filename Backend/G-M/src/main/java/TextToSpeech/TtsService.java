package TextToSpeech;

import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class TtsService {

    private final RestTemplate restTemplate;

    public TtsService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String generateSpeech(String text) {
        String url  = "http://localhost:8000/speak";

        Map<String, String> request = Map.of("text", text);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, String>> entity = new HttpEntity<>(request, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        return response.getBody().get("audio_path").toString();
    }
}
