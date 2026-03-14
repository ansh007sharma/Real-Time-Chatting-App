package com.cr.chat.controller;

import com.cr.chat.config.AppConstants;
import com.cr.chat.models.Message;
import com.cr.chat.models.Room;
import com.cr.chat.payload.MessageRequest;
import com.cr.chat.repo.RoomRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;

@Controller
@CrossOrigin(AppConstants.FRONT_END_BASE_VALUE)
public class ChatController {

    @Autowired
    private RoomRepo roomRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;//It’s like RestTemplate but for messaging instead of HTTP. Provided by Spring WebSocket + STOMP.



    // ---- Send text messages ----
    @MessageMapping("/sendMessage/{roomId}")
    @SendTo("/topic/room/{roomId}")
    public Message sendMessage(@DestinationVariable String roomId, @RequestBody MessageRequest request) {//@DestinationVariable is like pathVariable in STOMP
        Room room = roomRepository.findByRoomId(request.getRoomId());
        if (room == null) throw new RuntimeException("Room not found!");

        Message message = new Message();
        message.setSender(request.getSender());
        message.setContent(request.getContent());
        message.setContentType("text");
        message.setFileName(null);
        message.setFileUrl(null);
        message.setFileType(null);
        message.setTimeStamp(LocalDateTime.now());

        room.getMessages().add(message);
        roomRepository.save(room);

        return message;
    }

    // ---- Handle file/image upload ----
    @PostMapping("/api/v1/upload/{roomId}")
    @ResponseBody
    public Message uploadFile(
            @PathVariable String roomId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("sender") String sender
    ) throws IOException {
        Room room = roomRepository.findByRoomId(roomId);
        if (room == null) throw new RuntimeException("Room not found!");

        // Save locally
        String uploadDir = "uploads/";//Create uploads/ folder if missing.
        File dir = new File(uploadDir);
        if (!dir.exists()) dir.mkdirs();

        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();//Generate a unique file name.
        Path path = Paths.get(uploadDir + fileName);
        Files.write(path, file.getBytes());// Save the uploaded file’s bytes into that folder

        String fileUrl = "http://localhost:8080/uploads/" + fileName;

        Message message = new Message();
        message.setSender(sender);
        message.setFileUrl(fileUrl);
        message.setFileName(file.getOriginalFilename());
        message.setFileType(file.getContentType());
        message.setContentType(file.getContentType().startsWith("image") ? "image" : "file");
        message.setContent(null); // no text content
        message.setTimeStamp(LocalDateTime.now());

        room.getMessages().add(message);
        roomRepository.save(room);

        // Broadcast to WebSocket subscribers
        messagingTemplate.convertAndSend("/topic/room/" + roomId, message);

        return message;
    }
}
