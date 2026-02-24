



//App-Logic.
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



       
      //Agora-Config. 
 const APP_ID =  "c0aaefec9bad469eaa9f3d5562bf8dc0"
let client ;
let localAudioTrack;
















        /**App-Logic**/
        
 //hide-all-pages.       
function hideAllPages() {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
  });
}

/* ===============================
        NAVIGATION
================================ */

const navButtons = document.querySelectorAll(".nav-container button");
/*
let currentPage = null;

function navigate(targetId) {
  const nextPage = document.getElementById(targetId);
  if (!nextPage) return;

  if (currentPage) {
    currentPage.classList.remove("active");
  }

  nextPage.classList.add("active");
  currentPage = nextPage;

  navButtons.forEach(btn => btn.classList.remove("active-btn"));

  document
    .querySelector(`[data-target="${targetId}"]`)
    ?.classList.add("active-btn");

  history.pushState({}, "", `#${targetId}`);

  
    
  }
*/

function navigate(targetId) {

  const nextPage = document.getElementById(targetId);
  if (!nextPage) return;

  // ⭐ hide everything first
  hideAllPages();

  nextPage.classList.add("active");
  currentPage = nextPage;

  navButtons.forEach(btn => btn.classList.remove("active-btn"));

  document
    .querySelector(`[data-target="${targetId}"]`)
    ?.classList.add("active-btn");

  history.pushState({}, "", `#${targetId}`);
}





/* ===============================
        NAV BUTTON CLICKS
================================ */


navButtons.forEach(btn => {
  btn.addEventListener("click", () => {

    // ⭐ profile nav special handling
    if (btn.classList.contains("profile")) {
      openProfile(CURRENT_USER_ID);
      return;
    }

    // normal pages
    navigate(btn.dataset.target);
  });
});





/* ===============================
        BROWSER SUPPORT
================================ */

/*
window.addEventListener("load", () => {
  const route = location.hash.replace("#", "") || "flashcards";
  navigate(route);
});

window.addEventListener("popstate", () => {
  const route = location.hash.replace("#", "") || "flashcards";
  navigate(route);
});
*/

window.addEventListener("popstate", () => {

  const route = location.hash.replace("#", "") || "flashcards";

  if (route === "profile") {
    openProfile(CURRENT_USER_ID);
    return;
  }

  if (route === "edit-profile") {
    openEditProfile();
    return;
  }

  // default pages
  navigate(route);
});

window.addEventListener("load", () => {

  const route = location.hash.replace("#", "") || "flashcards";

  hideAllPages();

  if (route === "profile") {
    openProfile(CURRENT_USER_ID);
    return;
  }

  if (route === "edit-profile") {
    openEditProfile();
    return;
  }

  navigate(route);
});

/*
window.addEventListener("load", () => {

  const route = location.hash.replace("#", "") || "flashcards";

  if (route === "profile") {
    openProfile(CURRENT_USER_ID);
    return;
  }

  if (route === "edit-profile") {
    openEditProfile();
    return;
  }

  // default pages
  navigate(route);
});*/

/*
window.addEventListener("load", () => {
  const route = location.hash.replace("#", "") || "flashcards";
  navigate(route);

  loadVideoFeed();   // 👈 force first video load
}); */


//Supabase 
const supabaseClient = window.supabase.createClient(
  "https://lurvcfybamkaldegjvda.supabase.co",
  "sb_publishable_6wQXc0V5FBsypT8f1MNGyQ_HKEUSv3Y"
);


//Caching
let feedCache = [];
let feedLoaded = false;
const profileCache = {};
const profilePostsCache = {};






/*****
       Flashcards         
                   *****/
                   
const DEV_STOP_FEED = true;

const CURRENT_USER_ID = "fba79f77-289e-4a20-a7f8-c0c7316aa399";



const Videocontainer = document.getElementById("video-container");

const flashcards = document.getElementById("flashcards");




//Record-total-Views.
const viewedVideos = new Set();




async function recordView(videoId) {
  await supabaseClient.rpc("increment_view", {
    video_id: videoId
  });
}




// video observer
window.shortObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const video = entry.target;

    if (
      entry.isIntersecting &&
      entry.intersectionRatio > 0.6
    ) {
      const wrapper = video.closest(".short");
      const videoId = wrapper.dataset.videoId;

      if (!viewedVideos.has(videoId)) {
        viewedVideos.add(videoId);
        recordView(videoId);
      }

      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
}, { threshold: 0.6 });











// scroll observer
const infiniteObserver = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      loadVideoFeed();
    }
  },
  {
    root: document.querySelector(".Container-design"),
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

let PAGE_SIZE = 2;

let page = 0 ;

let isLoading = false;

let hasMore = true;












//load-video-DATA.
async function loadVideoFeed(){
  
  if(DEV_STOP_FEED) return;
  
  if (isLoading || !hasMore) return;

  isLoading = true;

  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error } = await supabaseClient
  .from("video_posts")
  .select(`
  id,
  user_id,
  video_url,
  caption,
  profiles (
    username,
    avatar_url
  )
`)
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
    wrapper.dataset.videoId = post.id;

    /* ================= VIDEO ================= */
    const video = document.createElement("video");
    video.src = post.video_url;
    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = "none";

    /* ================= ACTIONS ================= */
    const actions = document.createElement("div");
    actions.className = "video-actions";

    actions.innerHTML = `
      <button class="action-btn like-btn">
        <i class="ri-heart-line"></i>
        <span class="like-count">0</span>
      </button>
      <button class="action-btn comment-btn">
        <i class="ri-chat-3-line"></i>
      </button>
      <button class="action-btn share-btn">
        <i class="ri-share-forward-line"></i>
      </button>
    `;

    /* ================= BOTTOM USER INFO ================= */
    const bottomInfo = document.createElement("div");
    bottomInfo.className="video-bottom-info";
    bottomInfo.innerHTML = `
  <div class="user-row">
    <img class="user-avatar clickable-avatar"
         src="${post.profiles?.avatar_url || 'default.png'}"
         loading="lazy">
    <span class="username">
      ${post.profiles?.username || "user"}
    </span>
  </div>

  <div class="video-caption">
    ${post.caption || ""}
  </div>
`;

    /* ================= APPEND ================= */
    wrapper.append(video, actions, bottomInfo);
    Videocontainer.insertBefore(wrapper, sentinel);
    window.shortObserver.observe(video);
    wrapper.querySelector(".clickable-avatar").addEventListener("click", () => {
  openProfile(post.user_id, post.profiles);
});
  });
  
  

  console.log("renderVideos working");
}



// Cache-Logic
if (Array.isArray(data) && data.length > 0) {
  feedCache.push(...data);
  renderVideos(data);
}









//Like-Unlike-Logic.


 //Heart-Burst.
function heartBurst(btn) {
  const rect = btn.getBoundingClientRect();
  const container = btn.closest(".short");

  for (let i = 0; i < 6; i++) {
    const heart = document.createElement("div");
    heart.className = "heart-burst";
    heart.innerText = "❤️";

    // Random burst direction
    const x = (Math.random() - 0.5) * 80;
    const y = (Math.random() - 1) * 80;

    heart.style.left = rect.left - container.getBoundingClientRect().left + "px";
    heart.style.top = rect.top - container.getBoundingClientRect().top + "px";
    heart.style.setProperty("--x", `${x}px`);
    heart.style.setProperty("--y", `${y}px`);

    container.appendChild(heart);

    // Remove after animation
    setTimeout(() => heart.remove(), 700);
  }
}








//like-Unlike-Control.
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".like-btn");
  if (!btn) return;

  const icon = btn.querySelector("i");
  const countSpan = btn.querySelector(".like-count");

  let count = parseInt(countSpan.innerText);

  // ❤️ LIKE
  if (!btn.classList.contains("liked")) {
    btn.classList.add("liked");
    btn.classList.remove("unliked");

    icon.classList.remove("ri-heart-line");
    icon.classList.add("ri-heart-fill");
    icon.style.color = "#ff3b5c";

    countSpan.innerText = count + 1;

    // 💥 burst animation
    heartBurst(btn);
  }
  // 💔 UNLIKE
  else {
    btn.classList.remove("liked");
    btn.classList.add("unliked");

    icon.classList.remove("ri-heart-fill");
    icon.classList.add("ri-heart-line");
    icon.style.color = "white";

    countSpan.innerText = Math.max(0, count - 1);
  }
});








//Double-Tap
let lastTap = 0;

document.addEventListener("click", (e) => {
  const video = e.target.closest("video");
  if (!video) return;

  const now = Date.now();
  if (now - lastTap < 300) {
    const btn = video.closest(".short").querySelector(".like-btn");
    if (btn && !btn.classList.contains("liked")) {
      btn.click();
    }
  }
  lastTap = now;
});











//DOM-load-for-loadvideo;
/*
document.addEventListener("DOMContentLoaded", () => {
  loadVideoFeed();
  console.log("video loaded");
});*/






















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











//Template--And--Upload-logic.












//Template-open-Logic

const uploadSection = document.getElementById("upload-section");
const floatingUploadBtn = document.getElementById("template");
const closeUploadBtn = document.getElementById("closeUploadBtn");

floatingUploadBtn.addEventListener("click", () => {
  uploadSection.classList.add("active");
});

closeUploadBtn.addEventListener("click", () => {
  uploadSection.classList.remove("active");
  resetUploadUI();
});




















   //Upload-container.
   
  
  const videoInput = document.getElementById("videoInput");
const selectVideoBtn = document.getElementById("selectVideoBtn");
const previewVideo = document.getElementById("previewVideo");
const confirmUploadBtn = document.getElementById("confirmUploadBtn");
const captionInput = document.getElementById("captionInput");

let selectedFile = null; 





selectVideoBtn.addEventListener("click", () => {
  videoInput.click();
});

videoInput.addEventListener("change", (e) => {
  selectedFile = e.target.files[0];

  if (!selectedFile) return;

  // show preview
  previewVideo.src = URL.createObjectURL(selectedFile);
  previewVideo.style.display = "block";
  previewVideo.muted = true;
  previewVideo.play().catch(()=>{});
});





confirmUploadBtn.addEventListener("click", async () => {

  if (!selectedFile) {
    alert("Select video first");
    return;
  }

  confirmUploadBtn.textContent = "Sharing...";
  confirmUploadBtn.disabled = true;

  try {

    // unique file name
    const fileName = `public/${Date.now()}_${selectedFile.name}`;

    // 1️⃣ Upload to storage
    const { error: uploadError } = await supabaseClient.storage
      .from("Video")
      .upload(fileName, selectedFile);

    if (uploadError) throw uploadError;

    // 2️⃣ Get public url
    const { data: publicUrlData } = supabaseClient.storage
      .from("Video")
      .getPublicUrl(fileName);

    const videoUrl = publicUrlData.publicUrl;

    // 3️⃣ Insert into DB
    const { error: insertError } = await supabaseClient
      .from("video_posts")
      .insert({
       user_id : 
  "fba79f77-289e-4a20-a7f8-c0c7316aa399",
        video_url: videoUrl,
        caption: captionInput.value
      });

    if (insertError) throw insertError;

    alert("Posted 🎉");

    // reset UI
    resetUploadUI();

  } catch (err) {
    console.error(err);
    alert("Upload failed");
  }

  confirmUploadBtn.textContent = "Share";
  confirmUploadBtn.disabled = false;

});





function resetUploadUI() {
  previewVideo.src = "";
  previewVideo.style.display = "none";
  captionInput.value = "";
  videoInput.value = "";
  selectedFile = null;
}










//ReloadFeed
function reloadFeed() {
  page = 0;
  hasMore = true;
  loadVideoFeed();
  console.log("video-realoded")
}


//User-profile..

/* Old-function
async function openProfile(userId, profileData) {

  // 1️⃣ Navigate page
  navigate("profile");

  // 2️⃣ Fill header
  document.getElementById("profileAvatar").src =
    profileData?.avatar_url || "default.png";

  document.getElementById("profileUsername").textContent =
    profileData?.username || "User";

  // 3️⃣ Load videos
  const { data } = await supabaseClient
    .from("video_posts")
    .select("id, video_url")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  renderProfileVideos(data);
}.Old-function*/


 //Open-Profile
async function openProfile(userId) {

  navigate("profile");

  let profile;
  let posts;

const editBtn = document.getElementById("editProfileBtn");
const followBtn = document.getElementById("follow-btn");

if (userId === CURRENT_USER_ID) {
  editBtn.style.display = "block";
  followBtn.style.display = "none";
} else {
  editBtn.style.display = "none";
  followBtn.style.display = "block";
}

  /* =========================
        1️⃣ PROFILE CACHE
  ========================= */

  if (profileCache[userId]) {
    profile = profileCache[userId];
  } else {
    const { data } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    profile = data;
    profileCache[userId] = data;
  }

  document.getElementById("profileAvatar").src =
    profile?.avatar_url || "default.png";

  document.getElementById("profileUsername").textContent =
    profile?.username || "User";

  document.getElementById("User-Bio").textContent =
    profile?.bio || "";

  /* =========================
        2️⃣ POSTS CACHE
  ========================= */

  if (profilePostsCache[userId]) {
    posts = profilePostsCache[userId];
  } else {
    const { data } = await supabaseClient
      .from("video_posts")
      .select("id, video_url, views")
      .eq("user_id", userId);

    posts = data;
    profilePostsCache[userId] = data;
  }

  renderProfileVideos(posts);

  /* =========================
        3️⃣ STATS
  ========================= */

  const postCount = posts?.length || 0;
  const viewCount = posts?.reduce((sum, p) => sum + (p.views || 0), 0);

  document.getElementById("postCount").textContent = postCount;
  document.getElementById("viewCount").textContent = viewCount;

  /* =========================
        4️⃣ FOLLOWERS COUNT
  ========================= */

  const { count } = await supabaseClient
    .from("followers")
    .select("*", { count: "exact", head: true })
    .eq("following_id", userId);

  document.getElementById("followerCount").textContent = count || 0;
  
  await checkFollowState(userId);
  document.getElementById("follow-btn").dataset.profileId = userId;
}




//Exit-Profile
document.getElementById("exitProfileBtn").addEventListener("click", () => {
  navigate("flashcards");   // your feed page id
});


 async function checkFollowState(profileId) {

  const { data } = await supabaseClient
    .from("followers")
    .select("*")
    .eq("follower_id", CURRENT_USER_ID)
    .eq("following_id", profileId)
    .maybeSingle();

  const btn = document.getElementById("follow-btn");

  if (data) {
    btn.textContent = "Following";
    btn.dataset.following = "true";
  } else {
    btn.textContent = "Follow";
    btn.dataset.following = "false";
  }
}


//toggle-follow-BTN.
document.getElementById("follow-btn").addEventListener("click", async () => {

  const btn = document.getElementById("follow-btn");
  const profileId = btn.dataset.profileId;
  const isFollowing = btn.dataset.following === "true";

  if (isFollowing) {

    // UNFOLLOW
    await supabaseClient
      .from("followers")
      .delete()
      .eq("follower_id", CURRENT_USER_ID)
      .eq("following_id", profileId);

    btn.textContent = "Follow";
    btn.dataset.following = "false";

  } else {

    // FOLLOW
    await supabaseClient
      .from("followers")
      .insert({
        follower_id: CURRENT_USER_ID,
        following_id: profileId
      });

    btn.textContent = "Following";
    btn.dataset.following = "true";
  }

  // refresh follower count
  updateFollowerCount(profileId);

});


//followers-Count-Update
async function updateFollowerCount(profileId) {
  const { count } = await supabaseClient
    .from("followers")
    .select("*", { count: "exact", head: true })
    .eq("following_id", profileId);

  document.getElementById("followerCount").textContent = count || 0;
}




//render-Profile
function renderProfileVideos(posts) {

  if (!posts) return;

  const container = document.getElementById("profileVideo-cnt");
  container.innerHTML = "";

  posts.forEach(post => {

  const tile = document.createElement("div");
  tile.className = "profile-tile";
  tile.dataset.videoId = post.id;

  const video = document.createElement("video");
  video.src = post.video_url;
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.preload = "none";

  // ⭐ overlay
  const overlay = document.createElement("div");
  overlay.className = "profile-overlay";
  overlay.innerHTML = `<i class="ri-play-fill"></i>`;   // remix icon

  // overlay click → open feed
  overlay.addEventListener("click", (e) => {
    e.stopPropagation();
    openFeedAtVideo(post.id);
  });

  tile.append(video, overlay);
  container.appendChild(tile);
});
  
}




//Open-Feed-At-Video
function openFeedAtVideo(videoId) {

  // 1️⃣ Navigate back to feed
  navigate("flashcards");   // your feed page id

  // 2️⃣ Wait for DOM paint
  setTimeout(() => {

    const target = document.querySelector(
      `.short[data-video-id="${videoId}"]`
    );

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    } else {
      console.log("Video not loaded yet");
    }

  }, 300);
}



//open-Edit.
document.getElementById("editProfileBtn").addEventListener("click", () => {
  openEditProfile();
});


//Close-Edit.
document.getElementById("exitEditProfile").addEventListener("click", () => {
  openProfile(CURRENT_USER_ID);
});



//Open-Edit-Profile.
async function openEditProfile() {

  navigate("edit-profile");

  const { data } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", CURRENT_USER_ID)
    .single();

  document.getElementById("editAvatarPreview").src =
    data?.avatar_url || "default.png";

  document.getElementById("editUsername").value =
    data?.username || "";

  document.getElementById("editBio").value =
    data?.bio || "";
}




//Open-Edit-Profile.
 //1.Avatar-Change.
const avatarInput = document.getElementById("avatarInput");

document.getElementById("changeAvatarBtn").addEventListener("click", () => {
  avatarInput.click();
});

avatarInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  document.getElementById("editAvatarPreview").src =
    URL.createObjectURL(file);
});


//Saving-Avatar.
document.getElementById("saveProfileBtn").addEventListener("click", async () => {

  const username = document.getElementById("editUsername").value;
  const bio = document.getElementById("editBio").value;
  const avatarFile = avatarInput.files[0];

  let avatarUrl;

  // upload avatar if changed
  if (avatarFile) {
    const fileName = `avatars/${Date.now()}_${avatarFile.name}`;

    await supabaseClient.storage
      .from("avatars")
      .upload(fileName, avatarFile);

    const { data } = supabaseClient.storage
      .from("avatars")
      .getPublicUrl(fileName);

    avatarUrl = data.publicUrl;
  }

  await supabaseClient
    .from("profiles")
    .update({
      username,
      bio,
      ...(avatarUrl && { avatar_url: avatarUrl })
    })
    .eq("id", CURRENT_USER_ID);

  alert("Profile updated");

  // refresh profile page
  openProfile(CURRENT_USER_ID);
});




 /****
    Flashcards---Logic---End
               ****/










//Browser--rules
let mediaUnlocked = false;

document.addEventListener(
  "pointerdown", // 👈 IMPORTANT: use pointerdown, not click
  () => {
    mediaUnlocked = true;
    console.log("Media unlocked");
  },
  { once: true }
);  








/*****
       Voice-Logic
                    *****/



let currentRoomId = null;
let unsubscribeRoom = null;
let roomDeleteUnsub = null;
let user = null;






const createbtn = document.getElementById("create-room");
const container = document.getElementById("input-container");
const confirmbtn = document.getElementById("Confirm-button");
const Data = document.getElementById("data");



//voice-card-container.
createbtn.addEventListener("click", () => {
  createbtn.classList.add("hidden");
  container.classList.remove("hidden");
  Data.focus();
});

Data.addEventListener("input",()=>{
  confirmbtn.disabled = !Data.value.trim();
});





async function Createroom() {

  const UserInput = Data.value.trim();

  if (!UserInput || UserInput.length > 30) {
    alert("Invalid room name");
    return;
  }

  try {

    // ⭐ fetch avatar from Supabase profile
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("avatar_url")
      .eq("id", CURRENT_USER_ID)
      .single();

    const avatarUrl = profile?.avatar_url || null;

    // ⭐ create firebase room
    const docRef = await db.collection("rooms").add({
      name: UserInput,
      createdBy: CURRENT_USER_ID,
      adminAvatar: avatarUrl,   // snapshot for fast UI
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    Data.value = "";
    container.classList.add("hidden");
    createbtn.classList.remove("hidden");

    joinRoomAsAdmin(docRef.id);

  } catch (err) {
    console.error(err);
  }
  console.log("createroom")
}

async function joinRoomAsAdmin(roomId) {

  currentRoomId = roomId;

  try {

    // ⭐ fetch profile from Supabase
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("username, avatar_url")
      .eq("id", CURRENT_USER_ID)
      .single();

    const name = profile?.username || "User";
    const avatarUrl = profile?.avatar_url || null;

    // ⭐ add participant to Firebase room
    await db.collection("rooms")
      .doc(roomId)
      .collection("users")
      .doc(CURRENT_USER_ID)
      .set({
        name,
        avatarUrl,
        role: "admin",
        joinedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

    roomUI();

  } catch (err) {
    console.error(err);
  }
}



function loadrooms() {

  const VoiceContainer = document.getElementById("voice-card");

  db.collection("rooms")
    .orderBy("createdAt", "desc")
    .onSnapshot((snapshot) => {

      if (!snapshot) return;

      VoiceContainer.replaceChildren();

      snapshot.forEach((doc) => {

        const data = doc.data();

        const roomId = doc.id;
        const roomName = data?.name || "Room";
        const avatar = data?.adminAvatar || "default.png";
        const createdBy = data?.createdBy || null;

        voicecard(roomId, roomName, avatar, createdBy);
      });

    });
}


function voicecard(docId, roomName, avatarUrl, createdBy) {

  const Container = document.getElementById("voice-card");

  const card = document.createElement("div");
  card.className = "voice-card";
  card.dataset.roomId = docId;

  card.innerHTML = `
    <div class="vc-left">
      <img class="vc-avatar"
           src="${avatarUrl || "default.png"}"
           loading="lazy"
           decoding="async"
           onerror="this.src='default.png'">
    </div>

    <div class="vc-right">
      <div class="vc-top">
        <div class="live-dot"></div>
        <span class="live-text">Live now</span>
        <i class="ri-group-fill">
          <span class="member-count">0</span>
        </i>
      </div>

      <p class="room-name">${roomName}</p>
      <button class="join-btn">Join</button>
    </div>
  `;

  Container.appendChild(card);

  // ⭐ join button
  card.querySelector(".join-btn")
    .addEventListener("click", () => joinroom(docId));

  // ⭐ member count realtime
  const countEl = card.querySelector(".member-count");
  db.collection("rooms")
    .doc(docId)
    .collection("users")
    .onSnapshot((snap) => {
      countEl.textContent = snap.size;
    });

  // ⭐ avatar → creator profile
  if (createdBy) {
    card.querySelector(".vc-avatar")
      .addEventListener("click", (e) => {
        e.stopPropagation();
        openProfile(createdBy);
      });
  }
}

async function joinroom(docId) {

  // ⭐ prevent rejoin
  if (currentRoomId === docId) return;

  // ⭐ cleanup previous listeners
  if (unsubscribeRoom) unsubscribeRoom();
  if (roomDeleteUnsub) roomDeleteUnsub();

  currentRoomId = docId;

  try {

    // ⭐ ensure user exists in room participants
    await ensureUserJoined(docId);

    // ⭐ load metadata
    await roomData(docId);

    // ⭐ show UI
    roomUI();

    // ⭐ start listeners
    unsubscribeRoom = listeners(docId);
    roomDeleteUnsub = watchRoomDeletion(docId);

    // ⭐ pause all videos when entering voice
    pauseAllVideos?.();

  } catch (err) {
    console.error(err);
  }
}



async function ensureUserJoined(roomId) {

  const ref = db.collection("rooms")
    .doc(roomId)
    .collection("users")
    .doc(CURRENT_USER_ID);

  const snap = await ref.get();

  if (!snap.exists) {

    // fetch profile snapshot
    const { data } = await supabaseClient
      .from("profiles")
      .select("username, avatar_url")
      .eq("id", CURRENT_USER_ID)
      .single();

    await ref.set({
      name: data?.username || "User",
      avatarUrl: data?.avatar_url || null,
      role: "listener",
      joinedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
}



async function roomData(docId) {

  try {

    // ⭐ fetch profile snapshot
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("username, avatar_url")
      .eq("id", CURRENT_USER_ID)
      .single();

    const name = profile?.username || "User";
    const avatarUrl = profile?.avatar_url || null;

    // ⭐ write participant snapshot
    return db.collection("rooms")
      .doc(docId)
      .collection("users")
      .doc(CURRENT_USER_ID)
      .set({
        name,
        avatarUrl,
        joinedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

  } catch (err) {
    console.error(err);
  }
}



function roomUI() {
  document.getElementById("roomUI").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
  document.querySelector(".nav-container").classList.add("hidden");
}


let initialLoad = true;




function listeners(docId) {

  return db.collection("rooms")
    .doc(docId)
    .collection("users")
    .onSnapshot(snapshot => {

      snapshot.docChanges().forEach(change => {

        const data = change.doc.data();
        const avatar = data?.avatarUrl || "default.png";

        if (!initialLoad) {

          if (change.type === "added") {
            showmessage(data.name, "joined the room", avatar, "join");
          }

          if (change.type === "removed") {
            showmessage(data.name, "left the room", avatar, "leave");
          }
        }
      });

      initialLoad = false;
    });
}




function showmessage(name, actionText, avatarUrl, type = "join") {

  const container = document.getElementById("room-messages");
  if (!container) return;

  const msg = document.createElement("div");
  msg.className = `room-msg ${type}`;

  msg.innerHTML = `
    <img src="${avatarUrl || "default.png"}" onerror="this.src='default.png'">
    <span><b>${name}</b> ${actionText}</span>
  `;
  if (container.children.length > 3) {
  container.firstChild.remove();
}

  container.appendChild(msg);

  // ⭐ auto remove with fade
  setTimeout(() => {
    msg.style.animation = "msgExit 300ms ease forwards";
    setTimeout(() => msg.remove(), 300);
  }, 2500);
}



function watchRoomDeletion(roomId) {

  return db.collection("rooms")
    .doc(roomId)
    .onSnapshot(doc => {

      if (!doc.exists) {

        // ⭐ show system message
        showmessage("System", "room ended", null, "leave");

        // ⭐ cleanup listeners
        unsubscribeRoom?.();
        roomDeleteUnsub?.();

        // ⭐ remove self (optional cleanup)
        db.collection("rooms")
          .doc(roomId)
          .collection("users")
          .doc(CURRENT_USER_ID)
          .delete()
          .catch(()=>{});

        // ⭐ reset UI after delay
        setTimeout(() => {
          resetUI();
        }, 1500);
      }
    });
}


function leaveroom() {

  if (!currentRoomId) return;

  // ⭐ show leave message
  showmessage("You", "left the room", null, "leave");

  // ⭐ remove self from participants
  db.collection("rooms")
    .doc(currentRoomId)
    .collection("users")
    .doc(CURRENT_USER_ID)
    .delete()
    .catch(console.error);

  // ⭐ cleanup listeners
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  if (roomDeleteUnsub) {
    roomDeleteUnsub();
    roomDeleteUnsub = null;
  }

  // ⭐ clear state
  currentRoomId = null;

  // ⭐ reset UI with slight delay
  setTimeout(() => {
    resetUI();
  }, 800);
}




async function adminLeaveRoom(roomId) {

  if (!roomId) return;

  try {

    // ⭐ UX message
    showmessage("You", "ended the room", null, "leave");

    const roomRef = db.collection("rooms").doc(roomId);
    const usersSnap = await roomRef.collection("users").get();

    const batch = db.batch();

    usersSnap.forEach(doc => batch.delete(doc.ref));
    batch.delete(roomRef);

    await batch.commit();

    // ⭐ cleanup listeners
    unsubscribeRoom?.();
    roomDeleteUnsub?.();

    currentRoomId = null;

    // ⭐ delay UI reset
    setTimeout(() => {
      resetUI();
    }, 800);

  } catch (err) {
    console.error(err);
  }
}

function resetUI() {
  document.getElementById("roomUI").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.querySelector(".nav-container").classList.remove("hidden");
}
 
 confirmbtn.addEventListener("click", () => {
   Createroom();
 });
       //*Agora-voice-*//
       
       
       
       










  //Join-Voice-channel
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
   
  
  
  
  
  
  
  
  
  
    //Mic-Logic.
let isMicOn = true;






const micBtn = document.getElementById("micBtn");
const micIcon = document.getElementById("micIcon");










 //mic-btn-Logic.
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




   
    
    
    
    
    
    
     //Leave-Voice-channel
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
     
     
  







//Exit-Voice-room.
const exit = document.getElementById("close");
exit.addEventListener("click", () => {
  handleLeaveRoom(currentRoomId);
});
 









 /**** 
      Inside-Voice-room
                         ****/

 
 
 
 
 
 
 
 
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









     /*******END
             AGORA
                  ******/







  //calling-loadrooms-functions
  document.addEventListener("DOMContentLoaded", () => {
  loadrooms();
});









 /*****
        Voice-End
                   *****/











/*****
       Home-Logic
                        *****/







    //Home-UI&Data-Logic.
    
let adminActiveVideo = null;


//Render-Home-Ui
function renderHomeUI() {
  const Homeui = document.getElementById("Home-ui");
  if (!Homeui) return;

  Homeui.innerHTML = "";

  const UI = document.createElement("div");
  UI.classList.add("UIcnt");

  UI.innerHTML = `
    <div class="profile">
      <div class="H-avatar"></div>

      <div class="Admin-stats">
        <div class="Admin-post">
          <span>Posts</span>
          <span id="admin-post-count">0</span>
        </div>

        <div class="Admin-views">
          <span>Views</span>
          <span id="admin-view-count">0</span>
        </div>

        <div class="Admin-Followers">
          <span>Followers</span>
          <span id="admin-follower-count">0</span>
        </div>
      </div>
    </div>

    <div class="postGrid-cnt">
      <div class="Grids" id="adminPostGrid"></div>
    </div>
  `;

  Homeui.appendChild(UI);
  console.log("Admin Home UI injected");
}
//Load-Data
async function loadAdminHomeData() {
  try {
    const user = getUserId();

    // 🔐 Admin guard
    if (!isAdmin(user)) {
      console.warn("Access denied: not admin");
      return;
    }

    console.log("Loading admin home data...");

    /* ================== FETCH VIDEOS ================== */
    const { data: videos, error } = await supabaseClient
      .from("video_posts")
      .select("id, video_url, user_id, views, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    /* ================== POSTS ================== */
    const totalPosts = videos.length;

    /* ================== TOTAL VIEWS ================== */
    const totalViews = videos.reduce(
      (sum, v) => sum + (v.views || 0), 0
    );

    /* ================== TOTAL FOLLOWERS ================== */
    const { count: totalFollowers } = await supabaseClient
      .from("followers")
      .select("*", { count: "exact", head: true });

    /* ================== UPDATE UI ================== */
    document.getElementById("admin-post-count").innerText = totalPosts;
    document.getElementById("admin-view-count").innerText = totalViews;
    document.getElementById("admin-follower-count").innerText =
      totalFollowers || 0;

    /* ================== RENDER VIDEOS ================== */
    renderAdminHomeVideos(videos);

    console.log("Admin home loaded ✔");

  } catch (err) {
    console.error("Admin home load failed:", err);
  }
}
//Load-admin-data.
function renderAdminHomeVideos(videos) {
  const grid = document.getElementById("adminPostGrid");
  if (!grid) return;

  grid.innerHTML = "";

  videos.forEach(videoData => {
    const card = document.createElement("div");
    card.className = "admin-video-card";
    card.style.position = "relative";

    const video = document.createElement("video");
    video.src = videoData.video_url;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";

    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "cover";

    // ▶️ Play overlay
    const overlay = document.createElement("div");
    overlay.className = "admin-play-overlay";
    overlay.innerHTML = `<i class="ri-play-fill"></i>`;

    // Click logic
    card.addEventListener("click", () => {
      // Pause previously playing video
      if (adminActiveVideo && adminActiveVideo !== video) {
        adminActiveVideo.pause();
        const oldOverlay =
          adminActiveVideo.parentElement.querySelector(".admin-play-overlay");
        if (oldOverlay) oldOverlay.classList.remove("hidden");
      }

      if (video.paused) {
        video.play().catch(() => {});
        overlay.classList.add("hidden");
        adminActiveVideo = video;
      } else {
        video.pause();
        overlay.classList.remove("hidden");
        adminActiveVideo = null;
      }
    });

    card.append(video, overlay);
    grid.appendChild(card);
  });

  console.log("Admin videos rendered:", videos.length);
}





//Dashboard...



























      /*** Follow 
        &  Unfollow ***/











});