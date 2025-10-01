package com.example.generation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication(exclude = { SecurityAutoConfiguration.class })
@ComponentScan(basePackages = {"TextToImage","TextToVideo","TextToSpeech","ImageToText","SpeechToText","speechToImage","ImageToSpeech"})
public class generation {

	public static void main(String[] args) {
		SpringApplication.run(generation.class, args);
	}
}



















