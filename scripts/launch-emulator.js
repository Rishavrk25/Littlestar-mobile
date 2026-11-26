const { execSync } = require('child_process');
const fs = require('fs');

let adb = 'adb';
const fallbackAdb = 'C:\\LDPlayer\\LDPlayer9\\adb.exe';

if (fs.existsSync(fallbackAdb)) {
  adb = `"${fallbackAdb}"`;
}

try {
  console.log('🔄 Setting up port reverse for port 8088...');
  execSync(`${adb} reverse tcp:8088 tcp:8088`, { stdio: 'inherit' });
  console.log('📱 Launching LittleStar in Expo Go on LDPlayer...');
  execSync(`${adb} shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8088"`, { stdio: 'inherit' });
  console.log('✨ App launched on emulator!');
} catch (err) {
  console.error('⚠️ Could not auto-launch on emulator:', err.message);
}
