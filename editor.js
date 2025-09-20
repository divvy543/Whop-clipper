class VideoEditor {
  constructor() {
    this.initializeElements()
    this.bindEvents()
    this.loadTheme()
    this.initializeTimeline()
    this.setupVideoPlayer()
  }

  initializeElements() {
    this.videoPlayer = document.getElementById("videoPlayer")
    this.timeline = document.getElementById("timeline")
    this.timelineProgress = document.getElementById("timelineProgress")
    this.playhead = document.getElementById("playhead")
    this.startHandle = document.getElementById("startHandle")
    this.endHandle = document.getElementById("endHandle")
    this.playPauseBtn = document.getElementById("playPauseBtn")
    this.timeDisplay = document.getElementById("timeDisplay")
    this.backBtn = document.getElementById("backBtn")
    this.saveBtn = document.getElementById("saveBtn")
    this.exportBtn = document.getElementById("exportBtn")
    this.themeToggle = document.getElementById("editorThemeToggle")

    // Controls
    this.captionsToggle = document.getElementById("captionsToggle")
    this.overlayText = document.getElementById("overlayText")
    this.overlayPosition = document.getElementById("overlayPosition")
    this.overlaySize = document.getElementById("overlaySize")
    this.sizeValue = document.getElementById("sizeValue")
    this.startTime = document.getElementById("startTime")
    this.endTime = document.getElementById("endTime")
    this.previewTrimBtn = document.getElementById("previewTrimBtn")
    this.textOverlay = document.getElementById("textOverlay")

    // State
    this.isPlaying = false
    this.isDragging = false
    this.dragTarget = null
    this.startTrim = 0
    this.endTrim = 100
  }

  bindEvents() {
    // Navigation
    this.backBtn.addEventListener("click", () => window.close())
    this.saveBtn.addEventListener("click", this.handleSave.bind(this))
    this.exportBtn.addEventListener("click", this.handleExport.bind(this))
    this.themeToggle.addEventListener("click", this.toggleTheme.bind(this))

    // Video controls
    this.playPauseBtn.addEventListener("click", this.togglePlayPause.bind(this))
    this.videoPlayer.addEventListener("timeupdate", this.updateProgress.bind(this))
    this.videoPlayer.addEventListener("loadedmetadata", this.onVideoLoaded.bind(this))

    // Timeline
    this.timeline.addEventListener("click", this.handleTimelineClick.bind(this))
    this.startHandle.addEventListener("mousedown", (e) => this.startDrag(e, "start"))
    this.endHandle.addEventListener("mousedown", (e) => this.startDrag(e, "end"))

    // Global mouse events for dragging
    document.addEventListener("mousemove", this.handleDrag.bind(this))
    document.addEventListener("mouseup", this.stopDrag.bind(this))

    // Controls
    this.captionsToggle.addEventListener("change", this.toggleCaptions.bind(this))
    this.overlayText.addEventListener("input", this.updateTextOverlay.bind(this))
    this.overlayPosition.addEventListener("change", this.updateOverlayPosition.bind(this))
    this.overlaySize.addEventListener("input", this.updateOverlaySize.bind(this))
    this.startTime.addEventListener("input", this.updateTrimInputs.bind(this))
    this.endTime.addEventListener("input", this.updateTrimInputs.bind(this))
    this.previewTrimBtn.addEventListener("click", this.previewTrim.bind(this))
  }

  setupVideoPlayer() {
    // Load a sample video (placeholder)
    this.videoPlayer.src = "/video-player-placeholder.png"
    this.videoPlayer.load()
  }

  initializeTimeline() {
    this.startHandle.style.left = "0%"
    this.endHandle.style.left = "100%"
  }

  onVideoLoaded() {
    const duration = this.videoPlayer.duration || 60 // Fallback duration
    this.endTime.value = duration.toFixed(1)
    this.updateTimeDisplay()
  }

  togglePlayPause() {
    if (this.isPlaying) {
      this.videoPlayer.pause()
      this.playPauseBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="5,3 19,12 5,21" stroke="currentColor" stroke-width="2" fill="currentColor"/>
                </svg>
            `
    } else {
      this.videoPlayer.play()
      this.playPauseBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="6" y="4" width="4" height="16" stroke="currentColor" stroke-width="2" fill="currentColor"/>
                    <rect x="14" y="4" width="4" height="16" stroke="currentColor" stroke-width="2" fill="currentColor"/>
                </svg>
            `
    }
    this.isPlaying = !this.isPlaying
  }

  updateProgress() {
    const duration = this.videoPlayer.duration || 60
    const currentTime = this.videoPlayer.currentTime || 0
    const progress = (currentTime / duration) * 100

    this.timelineProgress.style.width = `${progress}%`
    this.playhead.style.left = `${progress}%`
    this.updateTimeDisplay()
  }

  updateTimeDisplay() {
    const currentTime = this.videoPlayer.currentTime || 0
    const duration = this.videoPlayer.duration || 60

    const formatTime = (time) => {
      const minutes = Math.floor(time / 60)
      const seconds = Math.floor(time % 60)
      return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    }

    this.timeDisplay.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`
  }

  handleTimelineClick(e) {
    if (this.isDragging) return

    const rect = this.timeline.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = (clickX / rect.width) * 100
    const duration = this.videoPlayer.duration || 60
    const newTime = (percentage / 100) * duration

    this.videoPlayer.currentTime = newTime
  }

  startDrag(e, target) {
    e.preventDefault()
    this.isDragging = true
    this.dragTarget = target
    document.body.style.cursor = "grabbing"
  }

  handleDrag(e) {
    if (!this.isDragging) return

    const rect = this.timeline.getBoundingClientRect()
    const dragX = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (dragX / rect.width) * 100))

    if (this.dragTarget === "start") {
      this.startTrim = Math.min(percentage, this.endTrim - 1)
      this.startHandle.style.left = `${this.startTrim}%`
      this.startTime.value = ((this.startTrim / 100) * (this.videoPlayer.duration || 60)).toFixed(1)
    } else if (this.dragTarget === "end") {
      this.endTrim = Math.max(percentage, this.startTrim + 1)
      this.endHandle.style.left = `${this.endTrim}%`
      this.endTime.value = ((this.endTrim / 100) * (this.videoPlayer.duration || 60)).toFixed(1)
    }
  }

  stopDrag() {
    this.isDragging = false
    this.dragTarget = null
    document.body.style.cursor = "default"
  }

  toggleCaptions() {
    console.log(`[v0] Captions ${this.captionsToggle.checked ? "enabled" : "disabled"}`)
    // Placeholder for captions functionality
  }

  updateTextOverlay() {
    this.textOverlay.textContent = this.overlayText.value
    this.textOverlay.classList.toggle("show", this.overlayText.value.trim() !== "")
  }

  updateOverlayPosition() {
    this.textOverlay.className = `text-overlay show ${this.overlayPosition.value}`
  }

  updateOverlaySize() {
    const size = this.overlaySize.value
    this.textOverlay.style.fontSize = `${size}px`
    this.sizeValue.textContent = `${size}px`
  }

  updateTrimInputs() {
    const duration = this.videoPlayer.duration || 60
    const startPercent = (Number.parseFloat(this.startTime.value) / duration) * 100
    const endPercent = (Number.parseFloat(this.endTime.value) / duration) * 100

    this.startTrim = Math.max(0, Math.min(startPercent, 99))
    this.endTrim = Math.max(1, Math.min(endPercent, 100))

    this.startHandle.style.left = `${this.startTrim}%`
    this.endHandle.style.left = `${this.endTrim}%`
  }

  previewTrim() {
    const startTime = Number.parseFloat(this.startTime.value) || 0
    const endTime = Number.parseFloat(this.endTime.value) || 60

    console.log(`[v0] Previewing trim from ${startTime}s to ${endTime}s`)
    this.videoPlayer.currentTime = startTime
    this.videoPlayer.play()

    // Stop at end time (simplified implementation)
    setTimeout(
      () => {
        if (this.videoPlayer.currentTime >= endTime) {
          this.videoPlayer.pause()
        }
      },
      (endTime - startTime) * 1000,
    )
  }

  handleSave() {
    console.log("[v0] Saving video edits")
    alert("Video saved successfully! (placeholder functionality)")
  }

  handleExport() {
    const settings = {
      startTime: this.startTime.value,
      endTime: this.endTime.value,
      overlayText: this.overlayText.value,
      overlayPosition: this.overlayPosition.value,
      overlaySize: this.overlaySize.value,
      captionsEnabled: this.captionsToggle.checked,
    }

    console.log("[v0] Exporting video with settings:", settings)
    alert("Video exported successfully! (placeholder functionality)")
  }

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme")
    const newTheme = currentTheme === "light" ? "dark" : "light"

    document.documentElement.setAttribute("data-theme", newTheme)
    localStorage.setItem("whop-clipper-theme", newTheme)
  }

  loadTheme() {
    const savedTheme = localStorage.getItem("whop-clipper-theme") || "dark"
    document.documentElement.setAttribute("data-theme", savedTheme)
  }
}

// Initialize the editor
window.editor = new VideoEditor()
