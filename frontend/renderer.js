const textInput = document.getElementById('text-input');
const fileInput = document.getElementById('file-input');
const captureBtn = document.getElementById('capture-btn');
const closeBtn = document.getElementById('close-btn');
const statusDiv = document.getElementById('status');

closeBtn.addEventListener('click', () => {
  window.electronAPI.closeWindow();
});

captureBtn.addEventListener('click', async () => {
  const text = textInput.value.trim();
  const file = fileInput.files[0];

  if (!text && !file) {
    showStatus('Please provide text or a file.', 'error');
    return;
  }

  captureBtn.disabled = true;
  showStatus('Capturing...', '');

  const formData = new FormData();
  if (text) formData.append('text', text);
  if (file) formData.append('file', file);

  try {
    const response = await window.electronAPI.capture(formData);
    if (response.recordId) {
      showStatus('Successfully captured!', 'success');
      textInput.value = '';
      fileInput.value = '';
    } else {
      showStatus('Capture failed: ' + (response.error || 'Unknown error'), 'error');
    }
  } catch (error) {
    showStatus('Error connecting to backend.', 'error');
    console.error(error);
  } finally {
    captureBtn.disabled = false;
  }
});

function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = type;
}
