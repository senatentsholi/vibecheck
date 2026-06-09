import { Platform } from 'react-native';

export async function pickImageAsset() {
  if (Platform.OS === 'web') {
    return pickImageAssetForWeb();
  }

  const ImagePicker = await import('expo-image-picker');
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { denied: true };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    base64: true,
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.length) return null;
  return normalizeAsset(result.assets[0]);
}

function pickImageAssetForWeb() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        resolve({
          uri: dataUrl,
          base64: dataUrl.split(',')[1] || '',
          mimeType: file.type || 'image/jpeg',
        });
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };

    input.click();
  });
}

function normalizeAsset(asset) {
  return {
    uri: asset.uri,
    base64: asset.base64,
    mimeType: asset.mimeType || 'image/jpeg',
  };
}
