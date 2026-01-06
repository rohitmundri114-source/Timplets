//firebase....
const firebaseConfig = {
  apiKey: "AIzaSyCPwWhQCM6DdqyseQxxs-KmH7kDlGbCuXo",
  authDomain: "timplets-62493.firebaseapp.com",
  projectId: "timplets-62493",
  storageBucket: "timplets-62493.firebasestorage.app",
  messagingSenderId: "216373115282",
  appId: "1:216373115282:web:a4090eef50f54b756a294b",
  measurementId: "G-LVZ75KXR5Z"
};
// Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  var db = firebase.firestore();
//----End---



//page-logic
const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll(".nav-container button");

let currentPage = document.querySelector(".page.active");

function navigate(targetId) {
  if (currentPage.id === targetId) return;

  const nextPage = document.getElementById(targetId);

  // hide current
  currentPage.classList.remove("active");

  // show next
  nextPage.classList.add("active");
  currentPage = nextPage;

  // nav state
  navButtons.forEach(btn => btn.classList.remove("active-btn"));
  document
    .querySelector(`[data-target="${targetId}"]`)
    .classList.add("active-btn");

  // URL (SPA feel)
  history.pushState({}, "", `#${targetId}`);
}



// nav clicks
navButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    navigate(btn.dataset.target);
  });
});





// browser back / refresh support
window.addEventListener("load", () => {
  const route = location.hash.replace("#", "") || "flashcards";
  navigate(route);
});

window.addEventListener("popstate", () => {
  const route = location.hash.replace("#", "") || "flashcards";
  navigate(route);
});





//flashcards-..

const videos = document.querySelectorAll(".short video");

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.play();
    } else {
      entry.target.pause();
    }
  });
}, { threshold: 0.7 });

videos.forEach(video => observer.observe(video));







//variable
const videocontainer = document.querySelector(".video-container")

const Template = document.getElementById("template");







//Template-preview
const CreateVideo = document.querySelector(".create-video")

CreateVideo.addEventListener("click", () => {
  videocontainer.classList.add("hidden");
  Template.classList.remove("hidden");
});






//Close-Template-preview.
const Closetemplate = document.getElementById
("close-template");

Closetemplate.addEventListener("click" , () => {
  Template.classList.add("hidden")
  videocontainer.classList.remove("hidden");
});






//1.Camera-Acess

const Cameraaccess = document.getElementById("Camera-Acess")

const Cameracontainer = document.getElementById("Camera-container")

Cameraaccess.addEventListener("click" , () => {
  Template.classList.add("hidden")
  Cameracontainer.classList.remove("hidden");
  
  startCamera();
});





//1.1 closing camera access.

const CloseCamera = document.getElementById("CloseCamera")


CloseCamera.addEventListener("click", () => {
  Cameracontainer.classList.add("hidden");
  Template.classList.remove("hidden");
  
  stopCamera();
});







//camera-Telecast.
let cameraStream = null;
const camera = document.getElementById("camera");
let currentFacingMode = "user";




//start-camera.
async function startCamera(){
  stopCamera(); // stop existing stream 

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: currentFacingMode },
      audio: false
    });

    camera.srcObject = cameraStream;
    await camera.play().catch(()=>{});

    // mirror only front camera
    camera.style.transform =
      currentFacingMode === "user" ? "scaleX(-1)" : "scaleX(1)";

  } catch (err) {
    alert("Camera error: " + err.name);
  }
}




//stop-camera.
function stopCamera(){
  if(cameraStream){
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  
}




//camera-swap.
const cameraSwap = document.getElementById("swap");

cameraSwap.addEventListener("click" , () => {
  currentFacingMode =
   currentFacingMode === "user" ?
   "environment" : "user";
   
   startCamera();
});





//camera-video-recording-logic.

 let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

function startRecording(){
  recordedChunks = [];

  mediaRecorder = new MediaRecorder(cameraStream, {
    mimeType: "video/webm"
  });

  mediaRecorder.ondataavailable = e => {
    if(e.data.size > 0){
      recordedChunks.push(e.data);
    }
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const videoURL = URL.createObjectURL(blob);

    console.log("Recorded video:", videoURL);

    // TEMP: preview recorded video
    camera.srcObject = null;
    camera.src = videoURL;
    camera.controls = true;
  };

  mediaRecorder.start();
  isRecording = true;
  Recording.classList.add("record");
}

function stopRecording(){
  mediaRecorder.stop();
  isRecording = false;
  Recording.classList.remove("record");
}

const Recording = document.getElementById("recording");

Recording.addEventListener("click", () => {
  if(!isRecording){
   startRecording();
  }
  else {
    stopRecording();
  }
  
});









//input-container-logic...
const createbtn = document.getElementById("create-room");
const container = 
document.getElementById("input-container");
const confirmbtn = document.getElementById("Confirm-button");
const Container = document.getElementById("voice-card");

//container-logic...
createbtn.addEventListener("click" , function(){
  createbtn.classList.add("hidden")
  container.classList.remove("hidden");
  
});








//data-saving-process.
 //Getting-elements.
 const Data = document.getElementById("data");
 Data.focus();
  function Createroom(){
    const UserInput = Data.value.trim();
    if(UserInput.length > 30){
      alert("words exceeded")
      return;
    }
    
    //firebase-process
    db.collection("rooms").add({
  name: UserInput,
  createdBy: user.id,
  createdAt: firebase.firestore.FieldValue.serverTimestamp()
  }).then((docRef)=> {
      console.log("Document written with id:",docRef.id);
      //Reset-UI.
      Data.value ="";
      
  container.classList.add("hidden")
  createbtn.classList.remove("hidden");
      
     //admin...
     joinRoomAsAdmin(docRef.id);
      
      
       })
      .catch((error) => {
       console.error("Error adding document: ", error);
  });

   };
  
  
  
  
  //admin-control
  
  function joinRoomAsAdmin(roomId) {
  currentRoomId = roomId;
  isAdmin = true;

  // save admin in users list
  db.collection("rooms")
    .doc(roomId)
    .collection("users")
    .doc(user.id)
    .set({
     name: user.name,
     avatarUrl: user.avatarUrl,
     role: "admin",
     joinedAt: 
     firebase.firestore.FieldValue.serverTimestamp()
    });

  openRoomUI();
}
  
  
  
  
  
  function openRoomUI() {
  document.getElementById("voice-card").classList.add("hidden");
  document.getElementById("roomUI").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
}

  
  
  
  //router-for-leaving
  async function handleLeaveRoom(roomId) {
    if (!roomId) return;
  const roomRef = db.collection("rooms").doc(roomId);
  const snap = await roomRef.get();
  if (!snap.exists) return;

  const { createdBy } = snap.data();

  if (createdBy === user.id) {
    await adminLeaveRoom(roomId);
  } else {
    leaveroom(roomId); 
    //existing function
  }
}
  
  
  
  
  
  async function adminLeaveRoom(roomId) {
  const roomRef = db.collection("rooms").doc(roomId);
  const usersRef = roomRef.collection("users");

  const usersSnap = await usersRef.get();

  const batch = db.batch();
  usersSnap.forEach(doc => batch.delete(doc.ref));
  await batch.commit();

  await roomRef.delete(); 
 // room gone
 if (unsubscribeRoom) unsubscribeRoom();
if (roomDeleteUnsub) roomDeleteUnsub();
resetUI();
}
  
  
  
  
  function resetUI() {
  const roomUi = document.getElementById("roomUI");
  const app = document.getElementById("app");
  const nav = document.querySelector(".nav-container");

  roomUi.classList.add("hidden");
  app.classList.remove("hidden");
  nav.classList.remove("hidden");

  if (roomDeleteUnsub) roomDeleteUnsub();
}


function watchRoomDeletion(roomId) {
  return db.collection("rooms")
    .doc(roomId)
    .onSnapshot(doc => {
      if (!doc.exists) {
        alert("Admin ended the room");
        resetUI();
      }
    });
}
  
  
 /**END***/
 
 
 
 
 
  //Loading-firebase-documents.
   function loadrooms() {
const VoiceContainer = document.getElementById("voice-card");

db.collection("rooms")
.orderBy("createdAt", "desc")
.onSnapshot((snapshot) => {

  //this fixes duplicates
  VoiceContainer.innerHTML = "";  

  snapshot.forEach((doc) => {  
    const data = doc.data();  

    voicecard(doc.id,data.name);  
  });  

});

} 
  
  
  
  
  
  //creating-voice-card.
  function voicecard(docId,userInput){
    const Container= document.getElementById("voice-card");
    const card = document.createElement("div");
    card.classList.add("voice-card")
 card.dataset.roomId = docId;
card.dataset.roomName = userInput;
    card.innerHTML =`
    <div class="vc-left">
    <div class="avatar"></div>
  </div>

  <div class="vc-right">
    <div class="vc-top">
      <div class="live-dot"></div>
      <span class="live-text">Live now</span>
       <i class="ri-group-fill">
       <span> 23 </span>
       </i> 
       
    </div>

    <p class="room-name">
    ${userInput}
    </p>

    <button class="join-btn">Join</button>
  </div>
  
    `
    
    Container.appendChild(card)
    
   const join = card.querySelector(".join-btn")
   join.addEventListener("click",
    async () => {
    await joinroom(docId)
     });
   }




let currentRoomId = null;
let unsubscribeRoom = null;
let roomDeleteUnsub = null;

const user = {
  id: "guest_" + Math.random().toString(36).slice(2, 9),
  name: "Guest",
  avatarUrl: "Assets/girl.jpg"
};





  //join-function
async  function joinroom(docId){
    currentRoomId = docId;
    roomData(docId)
    roomUI(docId)
    unsubscribeRoom =        listeners(docId)
    roomDeleteUnsub = watchRoomDeletion(docId);
    await Joinvoicechannel(docId)
  }
  




      //voice-room-data-(saved);
  function roomData(docId){
  db.collection("rooms")
    .doc(docId)
    .collection("users")
    .doc(user.id)
    .set({
      name: user.name,
      avatarUrl: user.avatarUrl,
      joinedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}
 
 
 
 
 
      //voice-room-UI.
   function roomUI(docId) {
   const app = document.getElementById("app");
   const nav = document.querySelector(".nav-container");
   const roomUi = document.getElementById("roomUI");
   //process...
   const UIData= docId;
   roomUi.classList.remove("hidden");
   app.classList.add("hidden");
   nav.classList.add("hidden");

    
  }
 
 
 
 
 
 
      //room-user-data.
    function listeners(docId) {
  return db
    .collection("rooms")
    .doc(docId)
    .collection("users")
    .onSnapshot(snapshot => {
      snapshot.docChanges().forEach(change => {
        const data = change.doc.data();
        const name = data.name;
        const avatarUrl = data.avatarUrl || "default.png";

        if (change.type === "added") {
          showmessage(name, "joined the room", avatarUrl,"join");
        }

        if (change.type === "removed") {
          showmessage(name, "left the room", avatarUrl,"leave");
        }
      });
    });
}
    
    
    
    
    //show-msg-in-viewbox.
    function showmessage(name, text, avatarUrl, type = "join") {
  const view = document.getElementById("view");

  const msg = document.createElement("div");

  //  base class (always)
  msg.classList.add("msgAlignbox");

  //  animation based on type
  if (type === "join") {
    msg.classList.add("join-msg");
  }

  if (type === "leave") {
    msg.classList.add("leave-msg");
  }

  // optional: store metadata
  msg.dataset.name = name;

  msg.innerHTML = `
    <div class="msgAvatar">
      <img src="${avatarUrl || 'girl.jpg'}" alt="${name}">
    </div>
    <div class="msgStyle">
      <p><strong>${name}</strong> ${text}</p>
    </div>
  `;

  //  FIRST add to DOM (important for animation)
  view.appendChild(msg);

  //  auto remove AFTER animation ends (best practice)
  if (type === "join" || type === "leave") {
    msg.addEventListener("animationend", () => {
      msg.remove();
    });
  }

  // optional: scroll (won't affect floating messages)
  view.scrollTop = view.scrollHeight;
}
 
 
 
 
 
   //leaving-room
     
  function leaveroom() {
  if (!currentRoomId) return; // safety

  // remove user from firestore
  db.collection("rooms")
    .doc(currentRoomId)
    .collection("users")
    .doc(user.id)
    .delete();

  // stop listening
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  currentRoomId = null; // reset

  // UI reset
  document.getElementById("roomUI").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.querySelector(".nav-container").classList.remove("hidden");
}

 
 
 
 
 
 
 //*Agora-voice-*//
 const APP_ID =  "c0aaefec9bad469eaa9f3d5562bf8dc0"
let client ;
let localAudioTrack;


async function Joinvoicechannel(docId){
   client = 
   AgoraRTC.createClient({ mode : "rtc" , codec : "vp8"});
   
     // listen to others
  client.on("user-published", async (user, mediaType) => {
    await client.subscribe(user, mediaType);
    if (mediaType === "audio") {
      user.audioTrack.play();
    }
  });

  // join channel
  await client.join(APP_ID, docId, null, user.id);

  // mic
  localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
  await client.publish([localAudioTrack]);

  console.log("Joined Agora:", roomId);
};
   
     
     
 async function leaveVoicechannel(){
    // Agora cleanup
  if (localAudioTrack) {
    localAudioTrack.stop();
    localAudioTrack.close();
  }

  if (client) {
    await client.leave();
  }
  };   
     
     
  




const exit = document.getElementById("close");
exit.addEventListener("click", () => {
  handleLeaveRoom(currentRoomId);
});
 



 

 
 //--start-voice-room.
  const Voicebtn = document.getElementById("voice_start");
 
   Voicebtn.addEventListener("click", async ()=>{
    await Joinvoicechannel(
      currentRoomId);
    Voicebtn.classList.add("hidden");
   });
 
 
 
 
 
 
 
 
 
 
 
   //mic-animation
   const micBtn = document.getElementById("micBtn");
const micIcon = document.getElementById("micIcon");

let muted = true;

micBtn.addEventListener("click", () => {
  muted = !muted;

  if (muted) {
    micBtn.classList.remove("unmuted");
    micBtn.classList.add("muted", "muted-anim");
    micIcon.className = "ri-mic-off-line";

    setTimeout(() => {
      micBtn.classList.remove("muted-anim");
    }, 300);

  } else {
    micBtn.classList.remove("muted");
    micBtn.classList.add("unmuted");
    micIcon.className = "ri-mic-line";
  }
});
/*******END******/







    //calling-functions.
  document.addEventListener("DOMContentLoaded", () => {
  loadrooms();
});

confirmbtn.addEventListener("click", Createroom);
  
 
 