// ================================
// Supabase Setup (CDN version)
// ================================
const SUPABASE_URL = "https://YOUR-PROJECT-ID.supabase.co";  // <-- replace
const SUPABASE_KEY = "YOUR-ANON-KEY";                        // <-- replace
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Example user (replace with real auth later if needed)
const USER_ID = "demo-user";

// ================================
// 1. Upload Video
// ================================
async function uploadVideo(file, userId) {
  const filePath = `user-${userId}/${Date.now()}.mp4`;

  // Upload file to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("videos")
    .upload(filePath, file);

  if (uploadError) {
    console.error("Upload failed:", uploadError);
    alert("Video upload failed!");
    return;
  }

  // Save metadata in Supabase table
  const { error: metaError } = await supabase.from("video_metadata").insert([
    { user_id: userId, path: filePath }
  ]);

  if (metaError) {
    console.error("Metadata save failed:", metaError);
    alert("Metadata save failed!");
    return;
  }

  console.log("Uploaded and saved:", filePath);
}

// ================================
// 2. Delete Old Videos (> 15 mins)
// ================================
async function deleteOldVideos() {
  const { data: videos, error } = await supabase
    .from("video_metadata")
    .select("*");

  if (error) {
    console.error("Fetch error:", error);
    return;
  }

  const now = Date.now();

  for (const video of videos) {
    const createdAt = new Date(video.created_at).getTime();
    if (now - createdAt > 15 * 60 * 1000) { // 15 minutes
      await supabase.storage.from("videos").remove([video.path]);
      await supabase.from("video_metadata").delete().eq("id", video.id);
      console.log("Deleted old video:", video.path);
    }
  }
}

// ================================
// 3. List Videos by User
// ================================
async function listVideos(userId) {
  const { data, error } = await supabase
    .from("video_metadata")
    .select("*")
    .eq("user_id", userId);

  if (error) {
    console.error("Fetch error:", error);
    return [];
  }

  return data;
}

// ================================
// 4. Hook up to UI
// ================================
document.addEventListener("DOMContentLoaded", () => {
  const uploadBtn = document.getElementById("uploadBtn");
  const videoInput = document.getElementById("videoInput");
  const videoList = document.getElementById("videoList");

  // Upload handler
  uploadBtn.addEventListener("click", async () => {
    const file = videoInput.files[0];
    if (file) {
      await uploadVideo(file, USER_ID);
      await refreshVideoList();
    } else {
      alert("Please select a video first.");
    }
  });

  // Refresh video list
  async function refreshVideoList() {
    await deleteOldVideos(); // cleanup first
    const videos = await listVideos(USER_ID);

    videoList.innerHTML = "";
    videos.forEach((video) => {
      const li = document.createElement("li");
      li.textContent = `${video.path} (created at: ${video.created_at})`;
      videoList.appendChild(li);
    });
  }

  // Load list on popup open
  refreshVideoList();
});
