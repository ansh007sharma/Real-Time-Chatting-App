package com.cr.chat.models;

import java.time.LocalDateTime;

public class Message {
    private String sender;
    private String content;       // for text messages
    private String fileUrl;       // for images/files
    private String fileType;      // MIME type (e.g., image/png, application/pdf)
    private String contentType;   // "text", "image", "file"
    private String fileName;      // original file name for downloads
    private LocalDateTime timeStamp;

    // --- Getters and setters ---
    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }

    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public LocalDateTime getTimeStamp() { return timeStamp; }
    public void setTimeStamp(LocalDateTime timeStamp) { this.timeStamp = timeStamp; }
}
