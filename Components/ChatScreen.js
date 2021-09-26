import { Avatar, IconButton } from "@material-ui/core";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import styled from "styled-components";
import { auth, db } from "../firebase";
import MoreVertIcon from "@material-ui/icons/MoreVert";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import { useCollection } from "react-firebase-hooks/firestore";
import InsertEmoticonIcon from "@material-ui/icons/InsertEmoticon";
import MicIcon from "@material-ui/icons/Mic";
import Message from "./Message";
import SendIcon from "@material-ui/icons/Send";
import { useEffect, useRef, useState } from "react";
import $ from "jquery"
import firebase from "firebase";
import KeyboardIcon from "@material-ui/icons/Keyboard";
import getRecipientEmail from "../utils/getRecipientEmail";
import TimeAgo from "timeago-react";
import "emoji-mart/css/emoji-mart.css";
import { Picker } from "emoji-mart";
import Popup from "reactjs-popup";
function ChatScreen({ chat, messages }) {
  const [isOpen, setIsopen] = useState(false);
  const [emojiPickerState, SetEmojiPicker] = useState(false);
  const [user] = useAuthState(auth);
  const [input, setInput] = useState("");
  const endOfMessageRef = useRef(null);
  const router = useRouter();
  const [messagesSnapshot] = useCollection(
    db
      .collection("chats")
      .doc(router.query.id)
      .collection("messages")
      .orderBy("timestamp", "asc")
  );

  const [recipientSnapshot] = useCollection(
    db
      .collection("users")
      .where("email", "==", getRecipientEmail(chat.users, user))
  );
  const scrollToBottom = () => {
    endOfMessageRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  const showMessages = () => {
    if (messagesSnapshot) {
      
      return messagesSnapshot.docs.map((message) => (
        <Message
          key={message.id}
          user={message.data().user}
          message={{
            ...message.data(),
            timestamp: message.data().timestamp?.toDate().getTime(),
          }}
        />
      ));
    } else {
      return JSON.parse(messages).map((message) => (
        <Message key={message.id} user={message.user} message={message} />
      ));
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    //Update the last seen
    db.collection("users").doc(user.uid).set(
      {
        lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    db.collection("chats").doc(router.query.id).collection("messages").add({
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      message: input,
      user: user.email,
      photoURL: user.photoURL,
    });

    setInput("");
    scrollToBottom();
  };
   function sendMessageOnEnter(event){
    var key = event.keyCode;
    if (key === 13) {
        sendMessage()
        
    }
  } 
  const recipientEmail = getRecipientEmail(chat.users, user);
  const recipient = recipientSnapshot?.docs?.[0]?.data();

  //disable button when there is no input (bug fix)
  const enabled = input.length > 0
  //emoji picker

  let emojiPicker;

  if (emojiPickerState) {
    
    emojiPicker = (
      <Picker
        style={{
          position: "absolute",
          // height: "50px",
          bottom: "55px",
          left: "12px",
        }}
        title="Pick your emoji…"
        emoji="point_up"
        
        onSelect={(emoji) => setInput(input + emoji.native)}
      />
    );
  }

  function triggerPicker(event) {
    event.preventDefault();
    setIsopen(!isOpen)
    SetEmojiPicker(!emojiPickerState);
    
  //send message when enter key is pressed
 
    //className = "emoji-mart-light"
  }
  // $(document).click(function () {
  //   var container = $(".emoji-mart-light");
  //   if (!container.is(event.target) && !container.has(event.target).length) {
  //     container.hide();
  //   }
  // });
  //closes the emojimart when clicked outside
  return (
    <Container>
      <Header>
        {recipient ? (
          <Avatar src={recipient?.photoURL} />
        ) : (
          <Avatar>{recipientEmail[0]}</Avatar>
        )}

        <HeaderInformation>
          <h3>{recipientEmail}</h3>
          {recipientSnapshot ? (
            <p>
              Last active:{" "}
              {recipient?.lastSeen?.toDate() ? (
                <TimeAgo datetime={recipient?.lastSeen?.toDate()} />
              ) : (
                "Unavailable"
              )}
            </p>
          ) : (
            <p>Loading last active...</p>
          )}
        </HeaderInformation>
        <HeaderIcons>
          <IconButton>
          <Popup trigger={<AttachFileIcon/>} >
          <div>Under Development</div>
        </Popup>
          </IconButton>
          <IconButton>
            <Popup trigger={<MoreVertIcon/>} >
          <div>Under Development</div>
        </Popup> 
          </IconButton>
        </HeaderIcons>
      </Header>
      <MessageContainer>
        {showMessages()}
        <EndOfMessage ref={endOfMessageRef} />
      </MessageContainer>
      <InputContainer onSubmit={(e) => e.preventDefault()}>
        <IconButton   calssName="emoji__picker" onClick={triggerPicker}>
          {isOpen ? <KeyboardIcon/> : <InsertEmoticonIcon/>}
          {/* <KeyboardIcon onClick={() => setIsopen(false)} xs={{display:`$(isOpen ? "none" : "inline")`}}/> */}
        </IconButton>
        <Input value={input} onSubmit={(e) => e.preventDefault()} onChange={(e) => setInput(e.target.value)} onKeyPress={(e => e.key === "Enter" ? sendMessage(e) : null)}/>
        {emojiPicker}
        <IconButton>
        <Popup trigger={<MicIcon/>} >
          <div>Under Development</div>
        </Popup>
        
        </IconButton>
        <IconButton disabled={!input} >
        <SendIcon
          type="submit"
          disabled={!enabled}
          onClick={sendMessage}
        />  
        </IconButton>
        
      </InputContainer>
    </Container>
  );
}

export default ChatScreen;
const Container = styled.div``;
const Header = styled.div`
  position: sticky;
  background-color: white;
  z-index: 100;
  top: 0;
  display: flex;
  padding: 11px;
  height: 80px;
  align-items: center;
  border-bottom: 1px solid whitesmoke;
`;
const HeaderInformation = styled.div`
  margin-left: 15px;
  flex: 1;
  > h3 {
    margin-bottom: 3px;
  }
  > p {
    font-size: 14px;
    color: gray;
  }
`;
const HeaderIcons = styled.div``;
const EndOfMessage = styled.div`
  margin-bottom: 50px;
`;
const MessageContainer = styled.div`
  padding: 30px;
  background-color: #e5ded8;
  min-height: 90vh;
`;

const InputContainer = styled.form`
  display: flex;
  align-items: center;
  padding: 10px;
  position: sticky;
  bottom: 0;
  background-color: white;
  z-index: 100;
`;
const Input = styled.input`
  flex: 1;
  outline: none;
  border: none;
  border-radius: 10px;
  background-color: whitesmoke;
  padding: 20px;
  margin-left: 15px;
  margin-right: 15px;
`;
