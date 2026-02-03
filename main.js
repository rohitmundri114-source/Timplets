document.addEventListener("DOMContentLoaded", () => {
  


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

//Supabase 


const supabaseClient = window.supabase.createClient(
  "https://lurvcfybamkaldegjvda.supabase.co",
  "sb_publishable_6wQXc0V5FBsypT8f1MNGyQ_HKEUSv3Y"
);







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



//Flashcards 
const Videocontainer = document.getElementById("video-container");

// video observer
window.shortObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      const video = entry.target;

      if (entry.isIntersecting && entry.intersectionRatio > 0.9) {
        document.querySelectorAll(".Container-design video").forEach(v => {
          if (v !== video) v.pause();
        });

        if (!video.src && video.dataset.src) {
          video.src = video.dataset.src;
        }

        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  },
  {
    root: document.querySelector(".Container-design"),
    threshold: 0.95
  }
);



// scroll observer
const infiniteObserver = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      loadVideoFeed();
    }
  },
  {
    root: document.querySelector
    (".Container-design"),
    threshold: 1
  }
);








let sentinel = document.getElementById("scroll-sentinel");

if (!sentinel) {
  sentinel = document.createElement("div");
  sentinel.id = "scroll-sentinel";
  sentinel.style.height = "1px";
  Videocontainer.appendChild(sentinel);
}

// NOW observe (this fixes your error)
infiniteObserver.observe(sentinel);





//pagnation-data.

let PAGE_SIZE = 7;

let page = 0 ;

let isLoading = false;

let hasMore = true;


//load-video-DATA.
async function loadVideoFeed(){
  if (isLoading || !hasMore) return;

  isLoading = true;

  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error } = await supabaseClient
    .from("video_posts")
    .select("id, video_url")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Load failed:", error);
    isLoading = false;
    return;
  }

  if (data.length < PAGE_SIZE) {
    hasMore = false; // no more videos
  }

  renderVideos(data);

  page++;
  isLoading = false;
}




//Render-videos

function renderVideos(posts) {
  posts.forEach(post => {
    const wrapper = document.createElement("div");
    wrapper.className = "short";

    const video = document.createElement("video");
    video.src = post.video_url;

    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = "metadata";

    wrapper.appendChild(video);

    // Insert BEFORE sentinel so sentinel stays last
    Videocontainer.insertBefore(wrapper, sentinel);

    window.shortObserver.observe(video);
  });
}



//DOM-load-for-loadvideo;
document.addEventListener("DOMContentLoaded", () => {
  loadVideoFeed();
  console.log("video loaded");
});






// One-tap unlock for Android Chrome
document.body.addEventListener(
  "touchstart",
  () => {
    document.querySelectorAll("video").forEach(v => {
      v.muted = true;
      v.play().catch(() => {});
    });
  },
  { once: true }
);





//Template 

const template = document.getElementById("template");


const TemplateUi = document.getElementById("template-UI");


const exitTemplate = document.getElementById("exit-template")






//Template-open-Logic
template.addEventListener("click" , () => {
  Videocontainer.classList.add("hidden");
  TemplateUi.classList.remove("hidden");
  loadTemplate();
});






//Template-close-logic.
exitTemplate.addEventListener("click" , () => {
  TemplateUi.classList.add("hidden")
  Videocontainer.classList.remove("hidden");
});






//Timplets-container.



 //Raw-video-upload-logic.
 const uploadBtn = document.getElementById("Upload-btn");
const videoInput = document.getElementById("videoinput");

uploadBtn.addEventListener("click", () => {
  videoInput.click();
});





//File-selction-Logic
videoInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Basic validation
  if (!file.type.startsWith("video/")) {
    alert("Please select a video");
    return;
  }

  if (file.size > 50 * 1024 * 1024) {
    alert("Video must be under 50MB");
    return;
  }

  await uploadVideo(file);

  videoInput.value = ""; // reset input
  
  console.log("video-input")
});




//video-uploaded-to-supabase
async function uploadVideo(file) {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `uploads/${Date.now()}.${fileExt}`;

    const { error } = await supabaseClient
      .storage
      .from("Video") // your bucket name
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false
      });

    if (error) throw error;

    const { data } = supabaseClient
      .storage
      .from("Video")
      .getPublicUrl(fileName);

    const publicUrl = data.publicUrl;

    await saveVideoMeta(publicUrl);

    console.log("Upload success:", publicUrl);

    // Reload feed
    reloadFeed();

  } catch (err) {
    console.error("Upload failed:", err);
    alert("Upload failed");
  }
}





//Saving-metadata
async function saveVideoMeta(videoURL) {
  const { error } = await supabaseClient
    .from("video_posts")
    .insert([
      {
        video_url: videoURL
      }
    ]);

  if (error) {
    console.error("DB insert failed:", error);
  }
  console.log("metadata-saved")
}





function reloadFeed() {
  page = 0;
  hasMore = true;
  container.innerHTML = "";
  loadVideoFeed();
  console.log("video-realoded")
}





//Template-Logic

async function loadTemplate() {
  
  const { data, error } = await supabaseClient
    .from("template")
    .select("*")
    .eq("is_active", true);

  if (error) {
    console.error(error);
    return;
  }
  renderTemplateGrid(data);
  
  console.log("status-Working");
}




function renderTemplateGrid(Timplates) {
  const picker = document.getElementById("Timplets");
  picker.innerHTML = "";

  Timplates.forEach(row => {
    const template = row.template;

    const card = document.createElement("div");
    card.className = "Timplets-card";

    const video = document.createElement("video");
    video.src = template.preview.clips[0]; // first preview clip
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;

    const name = document.createElement("div");
    name.className = "Timplets-name";
    name.innerText = row.name;

    card.appendChild(video);
    card.appendChild(name);

    card.onclick = () => {
      openTemplateStage(template)
      console.log("no-function");
    };

    picker.appendChild(card);
  });
}





function getSlotsFromTemplate(Template) {
  switch (Template.layout_type) {
    case "single":
      return 1;

    case "double":
      return 2;

    case "triple":
      return 3;

    default:
      return 1;
  }
  
} //Slots engine


//video-Upload-with-template.
let stageState = {
  template: null,
  slots: []
};


function openTemplateStage(Template) {
  
  stageState.template = Template;
stageState.slots = [];
  
  const stage = document.getElementById("StageTemplate");
  const canvas = document.getElementById("stage-canvas");

  if (!stage || !canvas) {
    console.error("Stage elements missing");
    return;
  }

  stage.classList.remove("hidden");
  TemplateUi.classList.add("hidden")
  

  // clear old content
  canvas.innerHTML = "";

  console.log("Template received:", Template);

  const slotCount = Template.requirements.clips;

  for (let index = 0; index < slotCount; index++) {
    const slotEl = document.createElement("div");
    slotEl.className = "stage-slot";
    slotEl.dataset.index = index;

    slotEl.innerHTML = `
      <div class="slot-placeholder">
        <span>Clip ${index + 1}</span>
        <button class="upload-btn">Upload</button>
        <input type="file" accept="video/*" hidden />
      </div>
    `;

    const uploadBtn = slotEl.querySelector(".upload-btn");
    const fileInput = slotEl.querySelector("input");

    uploadBtn.onclick = () => fileInput.click();

    fileInput.onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const url = URL.createObjectURL(file);

  // save file in state
  stageState.slots[index] = {
    file,
    previewUrl: url
  };

  slotEl.innerHTML = "";

  const video = document.createElement("video");
  video.src = url;
  video.muted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.style.width = "100%";
  video.style.height = "100%";
  video.style.objectFit = "cover";

  slotEl.appendChild(video);
};

    canvas.appendChild(slotEl);
  }

  console.log("Stage rendered with", slotCount, "slots");
}//stage-logic



//Exit-stage-Logic.
document.getElementById("exitStage").onclick = () => {
  // Clear state
  stageState.template = null;
  stageState.slots = [];

  // Hide stage
  document.getElementById("StageTemplate").classList.add("hidden");

  // Show template picker again
  TemplateUi.classList.remove("hidden");
};


//Confirm-btn-Logic.
document.getElementById("confirmStage").onclick = async () => {
  if (!stageState.template) return;

  // Validate all slots filled
  const required = stageState.template.requirements.clips;
  if (stageState.slots.length < required) {
    alert("Please upload all clips");
    return;
  }

  try {
    // Upload each slot video
    const uploadedUrls = [];

    for (let i = 0; i < stageState.slots.length; i++) {
      const slot = stageState.slots[i];
      const url = await uploadVideo(slot.file);
      uploadedUrls.push(url);
    }

    // Save template post meta
    await saveTemplatePost({
      template_id: stageState.template.id,
      clips: uploadedUrls
    });

    // Cleanup & go back to feed
    stageState.template = null;
    stageState.slots = [];

    document.getElementById("StageTemplate").classList.add("hidden");
    
    Videocontainer.classList.remove("hidden");
    
    reloadFeed();

  } catch (err) {
    console.error(err);
    alert("Upload failed");
  }
};




//saving-video-template.
async function saveTemplatePost(data) {
  const { error } = await supabaseClient
    .from("video_posts")
    .insert([
      {
        template_id: data.template_id,
        clips: data.clips  // JSON array
      }
    ]);

  if (error) throw error;
}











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
  
  
  
  
  //Logic-for-admin-leave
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
   
  
let isMicOn = true;

const micBtn = document.getElementById("micBtn");
const micIcon = document.getElementById("micIcon");

micBtn.addEventListener("click", async () => {
  if (!localAudioTrack) {
    console.warn("Mic not started yet");
    return;
  }

  isMicOn = !isMicOn;

  // 🔊 Agora mic control
  await localAudioTrack.setEnabled(isMicOn);

  //  UI + animation
  if (isMicOn) {
    micIcon.classList.remove("muted-anim");
    micIcon.classList.add("mic-btn.unmuted");
  } else {
    micIcon.classList.remove("mic-btn.unmuted");
    micIcon.classList.add("muted-anim");
  }
});




   
     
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
   const MicBtn = document.getElementById("micBtn");
const MicIcon = document.getElementById("micIcon");

let muted = true;

MicBtn.addEventListener("click", () => {
  muted = !muted;

  if (muted) {
    MicBtn.classList.remove("unmuted");
    MicBtn.classList.add("muted", "muted-anim");
    MicIcon.className = "ri-mic-off-line";

    setTimeout(() => {
      MicBtn.classList.remove("muted-anim");
    }, 300);

  } else {
    MicBtn.classList.remove("muted");
    MicBtn.classList.add("unmuted");
    MicIcon.className = "ri-mic-line";
  }
});
/*******END******/







    //calling-functions.
  document.addEventListener("DOMContentLoaded", () => {
  loadrooms();
});

confirmbtn.addEventListener("click", Createroom);
  
 
});