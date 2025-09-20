class WhopVideoClipper {
  constructor() {
    this.initializeElements()
    this.bindEvents()
    this.loadTheme()
    this.clips = []
  }

  initializeElements() {
    this.uploadArea = document.getElementById("uploadArea")
    this.fileInput = document.getElementById("fileInput")
    this.linkInput = document.getElementById("linkInput")
    this.uploadBtn = document.getElementById("uploadBtn")
    this.generateBtn = document.getElementById("generateBtn")
    this.exportAllBtn = document.getElementById("exportAllBtn")
    this.themeToggle = document.getElementById("themeToggle")
    this.resultsSection = document.getElementById("resultsSection")
    this.clipsContainer = document.getElementById("clipsContainer")
    this.loadingState = document.getElementById("loadingState")
    this.promptInput = document.getElementById("promptInput")

    // Processing options
    this.clippedAI = document.getElementById("clippedAI")
    this.funclip = document.getElementById("funclip")
    this.captions = document.getElementById("captions")
  }

  bindEvents() {
    // Upload area events
    this.uploadArea.addEventListener("click", () => this.fileInput.click())
    this.uploadArea.addEventListener("dragover", this.handleDragOver.bind(this))
    this.uploadArea.addEventListener("dragleave", this.handleDragLeave.bind(this))
    this.uploadArea.addEventListener("drop", this.handleDrop.bind(this))

    // File input
    this.fileInput.addEventListener("change", this.handleFileSelect.bind(this))

    // Buttons
    this.uploadBtn.addEventListener("click", this.handleUpload.bind(this))
    this.generateBtn.addEventListener("click", this.handleGenerateClips.bind(this))
    this.exportAllBtn.addEventListener("click", this.handleExportAll.bind(this))
    this.themeToggle.addEventListener("click", this.toggleTheme.bind(this))
  }

  handleDragOver(e) {
    e.preventDefault()
    this.uploadArea.classList.add("dragover")
  }

  handleDragLeave(e) {
    e.preventDefault()
    this.uploadArea.classList.remove("dragover")
  }

  handleDrop(e) {
    e.preventDefault()
    this.uploadArea.classList.remove("dragover")

    const files = e.dataTransfer.files
    if (files.length > 0 && files[0].type.startsWith("video/")) {
      this.fileInput.files = files
      this.handleFileSelect()
    }
  }

  handleFileSelect() {
    const file = this.fileInput.files[0]
    if (file) {
      this.uploadArea.querySelector("p").textContent = `Selected: ${file.name}`
    }
  }

  async handleUpload() {
    const file = this.fileInput.files[0]
    const link = this.linkInput.value.trim()

    if (!file && !link) {
      alert("Please select a video file or enter a link")
      return
    }

    this.showLoading(true)

    // Simulate upload process
    await this.simulateDelay(2000)

    this.showLoading(false)
    alert("Video uploaded successfully! Now select processing options and generate clips.")
  }

  async handleGenerateClips() {
    const hasProcessingOption = this.clippedAI.checked || this.funclip.checked || this.captions.checked
    const hasPrompt = this.promptInput.value.trim()

    if (!hasProcessingOption && !hasPrompt) {
      alert("Please select at least one processing option or enter a prompt")
      return
    }

    this.showLoading(true)

    // Simulate clip generation
    await this.simulateDelay(3000)

    // Generate sample clips
    this.generateSampleClips()

    this.showLoading(false)
    this.showResults(true)
  }

  generateSampleClips() {
    const sampleClips = [
      { id: 1, name: "Highlight 1", duration: "0:15", thumbnail: "/video-thumbnail.png" },
      { id: 2, name: "Highlight 2", duration: "0:23", thumbnail: "/video-thumbnail.png" },
      { id: 3, name: "Highlight 3", duration: "0:18", thumbnail: "/video-thumbnail.png" },
    ]

    this.clips = sampleClips
    this.renderClips()
  }

  renderClips() {
    this.clipsContainer.innerHTML = ""

    this.clips.forEach((clip) => {
      const clipElement = this.createClipElement(clip)
      this.clipsContainer.appendChild(clipElement)
    })
  }

  createClipElement(clip) {
    const clipDiv = document.createElement("div")
    clipDiv.className = "clip-item"
    clipDiv.innerHTML = `
            <div class="clip-preview" onclick="window.clipper.previewClip(${clip.id})">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="5,3 19,12 5,21" stroke="currentColor" stroke-width="2" fill="currentColor"/>
                </svg>
            </div>
            <div class="clip-info">
                <h4>${clip.name}</h4>
                <p>Duration: ${clip.duration}</p>
            </div>
            <div class="clip-actions">
                <button class="btn btn-secondary" onclick="window.clipper.editClip(${clip.id})">Edit</button>
                <button class="btn btn-primary" onclick="window.clipper.downloadClip(${clip.id})">Download</button>
                <button class="btn btn-secondary" onclick="window.clipper.deleteClip(${clip.id})">Delete</button>
            </div>
        `
    return clipDiv
  }

  previewClip(clipId) {
    console.log(`[v0] Previewing clip ${clipId}`)
    alert(`Preview clip ${clipId} (placeholder functionality)`)
  }

  editClip(clipId) {
    console.log(`[v0] Opening editor for clip ${clipId}`)
    // Open editor in new tab
    window.open(chrome.runtime.getURL("editor.html"), "_blank")
  }

  downloadClip(clipId) {
    console.log(`[v0] Downloading clip ${clipId}`)
    alert(`Downloading clip ${clipId} (placeholder functionality)`)
  }

  deleteClip(clipId) {
    this.clips = this.clips.filter((clip) => clip.id !== clipId)
    this.renderClips()

    if (this.clips.length === 0) {
      this.showResults(false)
    }
  }

  handleExportAll() {
    if (this.clips.length === 0) {
      alert("No clips to export")
      return
    }

    console.log(`[v0] Exporting ${this.clips.length} clips`)
    alert(`Exporting ${this.clips.length} clips (placeholder functionality)`)
  }

  showLoading(show) {
    this.loadingState.style.display = show ? "block" : "none"
  }

  showResults(show) {
    this.resultsSection.style.display = show ? "block" : "none"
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

  async simulateDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

// Initialize the app
window.clipper = new WhopVideoClipper()
