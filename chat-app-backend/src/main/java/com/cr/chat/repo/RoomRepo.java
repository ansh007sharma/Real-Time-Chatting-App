package com.cr.chat.repo;

import com.cr.chat.models.Room;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RoomRepo extends MongoRepository<Room,String> {
    //get room using room id
    Room findByRoomId(String roomID);
}
