import React from "react";
import chatIcon from "../assets/speak.png"
import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { createRoomApi, joinChatApi } from "../services/RoomService";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router";
const JoinCreateChat = () => {
  const [detail, setDetail] = useState({
    roomId: "",
    userName: "",
  });

  function handleFormInputChange(event) {
    setDetail({
      ...detail,
      [event.target.name]: event.target.value,
    });
  }

  const {roomId,currentUser,connected,setRoomId, setCurrentUser,setConnected}=useChatContext()
  const navigate =useNavigate()

  async function joinChat(){
    if(validateForm()){
      try{
        const room = await joinChatApi(detail.roomId)
        toast.success("Joined room successfully");
        setCurrentUser(detail.userName);
        setRoomId(room.roomId);
        setConnected(true)
        navigate("/chat")
        //redirect to chat page
      }catch(error){
        if(error.status == 400){
          toast.error(error.response.data);
        }else{toast.error("Room ID does not exist!!");
        }
        console.log(error);
        
      }
    }
  }

  async function createRoom(){
    if(validateForm()){
    //api call to create room
    try{
     const response = await createRoomApi(detail.roomId);
     toast.success("Room created successfully");
     setCurrentUser(detail.userName);
     setRoomId(response.roomId);
     setConnected(true)
     navigate("/chat")
     //redirect to chat page
    }catch(error){
      console.log(error);
      if(error.status == 400){
        toast.error("Room ID already exists!!");
      }else{
        toast.error("Error in creating room");
      }
    }
   }
  }
  function validateForm(){
    if(detail.roomId.trim()==="" || detail.userName.trim()===""){
      toast.error("Please fill all the fields");
      return false;
    }
    return true;
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="p-10 dark:border-gray-700 border w-full flex flex-col gap-5 max-w-md rounded dark:bg-gray-900 shadow">
        <div>
          <img src={chatIcon} className="w-24 mx-auto" alt="chatIcon"/>
        </div>
        <h1 className="text-2xl font-semibold text-center">
          Join Room / Create Room..
        </h1>
        {/*Your name field div*/}
        <div className="text-left">
          <label htmlFor="name" className="block font-medium mb-2">
            Your Name
          </label>
          <input
          onChange={handleFormInputChange}
          value={detail.userName}
          name="userName"
            type="text"
            id="name"
            placeholder="Enter your name"
            className="w-full dark:bg-gray-600 px-4 py-2 border dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/*roomId field div*/}
        <div className="text-left">
          <label htmlFor="roomId" className="block font-medium mb-2">
            Room ID / New Room ID
          </label>
          <input
          onChange={handleFormInputChange}
          value={detail.roomId}
            placeholder="Enter room ID"
            name="roomId"
            type="text"
            id="roomId"
            className="w-full dark:bg-gray-600 px-4 py-2 border dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></input>
        </div>
        {/* Button Div */}
        <div className="flex justify-center gap-4 mt-3">
          <button onClick={joinChat} className="flex-1 px-3 py-2 dark:bg-blue-500 hover:dark:bg-blue-800 rounded-full ">
            Join Room   
          </button>

        
          <button onClick={createRoom}className="flex-1 px-3 py-2 dark:bg-orange-500 hover:dark:bg-orange-800 rounded-full  ">
            Create Room
          </button>
          </div>
      </div>
    </div>
  );
};
export default JoinCreateChat;
