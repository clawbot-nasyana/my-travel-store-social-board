// Client configuration
const clientSlug = 'my-travel-store';
const brandName = 'My Travel Store';

// DOM Elements
const ratioBtns = document.querySelectorAll('.ratio-btn');
const tiles = document.querySelectorAll('.tile');
const tileDownloadBtns = document.querySelectorAll('.tile-download');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const yearSpan = document.getElementById('year');

// Set current year in footer
yearSpan.textContent = new Date().getFullYear();

// Current ratio state
let currentRatio = '1:1';

// Ratio toggle functionality
ratioBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const ratio = btn.dataset.ratio;
    
    // Update active state
    ratioBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    // Update tiles
    currentRatio = ratio;
    tiles.forEach(tile => {
      tile.dataset.ratio = ratio;
    });
  });
});

// Download individual tile
async function downloadTile(tile, postNumber) {
  const variety = tile.dataset.variety;
  const ratio = tile.dataset.ratio;
  
  // Wait for fonts to load
  await document.fonts.ready;
  
  try {
    const canvas = await html2canvas(tile, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#141414',
      logging: false
    });
    
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${clientSlug}_${variety}_post-${postNumber}_${ratio.replace(':', 'x')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading tile:', error);
    alert('Failed to download image. Please try again.');
  }
}

// Add click handlers to tile download buttons
tileDownloadBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    const postNumber = btn.dataset.post;
    const tile = document.querySelector(`.tile[data-post="${postNumber}"]`);
    
    // Show loading state
    const originalText = btn.innerHTML;
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
        <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
      </svg>
      Generating...
    `;
    btn.disabled = true;
    
    await downloadTile(tile, postNumber);
    
    // Restore button state
    btn.innerHTML = originalText;
    btn.disabled = false;
  });
});

// Download all tiles as ZIP
async function downloadAll() {
  const zip = new JSZip();
  const folder = zip.folder(`${clientSlug}-social-posts`);
  
  // Show loading state
  const originalText = downloadAllBtn.innerHTML;
  downloadAllBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
      <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
    </svg>
    Generating...
  `;
  downloadAllBtn.disabled = true;
  
  // Wait for fonts to load
  await document.fonts.ready;
  
  try {
    let completed = 0;
    const total = tiles.length;
    
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const postNumber = tile.dataset.post;
      const variety = tile.dataset.variety;
      const ratio = tile.dataset.ratio;
      
      const canvas = await html2canvas(tile, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#141414',
        logging: false
      });
      
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      const arrayBuffer = await blob.arrayBuffer();
      
      folder.file(
        `${variety}_post-${String(postNumber).padStart(2, '0')}_${ratio.replace(':', 'x')}.png`,
        arrayBuffer
      );
      
      completed++;
      downloadAllBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
          <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
        </svg>
        ${Math.round((completed / total) * 100)}%
      `;
    }
    
    // Generate ZIP
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${clientSlug}-social-posts.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error creating ZIP:', error);
    alert('Failed to create ZIP file. Please try again.');
  } finally {
    // Restore button state
    downloadAllBtn.innerHTML = originalText;
    downloadAllBtn.disabled = false;
  }
}

// Add click handler to download all button
downloadAllBtn.addEventListener('click', downloadAll);

// Add spinning animation for loading states
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .spin {
    animation: spin 1s linear infinite;
  }
`;
document.head.appendChild(style);

// Initialize - ensure fonts are loaded before any renders
document.fonts.ready.then(() => {
  console.log('Fonts loaded, board ready');
});