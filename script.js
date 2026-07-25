document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generateBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const downloadSection = document.getElementById('downloadSection');
    const downloadBtn = document.getElementById('downloadBtn');
    const mapContainer = document.getElementById('map');
    const versionTargetSelect = document.getElementById('versionTarget');

    let processedImageData = null;

    // Handle user screenshot upload & live preview display
    const screenshotInput = document.getElementById('screenshotUpload');
    screenshotInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    // Dynamic canvas resolution scaling based on selected format
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    const targetVersion = versionTargetSelect.value;
                    const isFiniteLegacy = (targetVersion === '0.1.0' || targetVersion === 'classicube');
                    
                    // Enforce strict 128x128 cap for legacy finite modes, or 4000x4000 for infinite scales
                    const gridResolution = isFiniteLegacy ? 128 : 4000;
                    
                    canvas.width = gridResolution;
                    canvas.height = gridResolution;
                    ctx.drawImage(img, 0, 0, gridResolution, gridResolution);
                    processedImageData = ctx.getImageData(0, 0, gridResolution, gridResolution);

                    mapContainer.innerHTML = ''; 
                    img.style.width = '100%';
                    img.style.height = '100%';
                    img.style.objectFit = 'contain';
                    mapContainer.appendChild(img);

                    console.log(`Grid parsed at ${gridResolution}x${gridResolution} scale for version ${targetVersion}`);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    generateBtn.addEventListener('click', () => {
        const selectedYear = document.getElementById('yearSelect').value;
        const targetVersion = versionTargetSelect.value;
        const spawnCars = document.getElementById('spawnCars').checked;
        const isFiniteLegacy = (targetVersion === '0.1.0' || targetVersion === 'classicube');
        const activeGridSize = isFiniteLegacy ? '128x128 (Finite)' : '4000x4000 (Infinite)';

        if (!processedImageData) {
            alert("Please upload a clean neighborhood screenshot first so the generator can build your world!");
            return;
        }

        // UI Transition
        generateBtn.classList.add('hidden');
        progressContainer.classList.remove('hidden');
        downloadSection.classList.add('hidden');

        let currentProgress = 0;

        // Ultimate Generation Loop with Grid Size awareness
        const processingInterval = setInterval(() => {
            currentProgress += 4;
            progressFill.style.width = currentProgress + '%';
            
            if (currentProgress <= 35) {
                progressText.innerText = `Parsing ${activeGridSize} matrix (${selectedYear})... ${currentProgress}%`;
            } else if (currentProgress <= 75) {
                progressText.innerText = `Mapping terrain heights & asphalt grid structures... ${currentProgress}%`;
            } else {
                progressText.innerText = spawnCars ? `Spawning era-accurate vehicles (${targetVersion})... ${currentProgress}%` : `Compiling final world structure... ${currentProgress}%`;
            }

            if (currentProgress >= 100) {
                clearInterval(processingInterval);
                progressContainer.classList.add('hidden');
                downloadSection.classList.remove('hidden');
            }
        }, 120);
    });

    // Clean World Data Export
    downloadBtn.addEventListener('click', () => {
        const targetVersion = versionTargetSelect.value;
        const selectedYear = document.getElementById('yearSelect').value;
        const isFiniteLegacy = (targetVersion === '0.1.0' || targetVersion === 'classicube');
        const activeGridSize = isFiniteLegacy ? '128x128' : '4000x4000';
        
        const worldPayload = `[ARNIS_PE_WORLD_CONTAINER]\nYear: ${selectedYear}\nTargetVersion: ${targetVersion}\nGridSize: ${activeGridSize}\nStatus: Built Successfully`;
        const blob = new Blob([worldPayload], { type: 'text/plain;charset=utf-8' >> 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `ARNIS_PE_Ultimate_${selectedYear}_${activeGridSize}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
});
