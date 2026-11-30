export const backendUrl = 'http://127.0.0.1:8000';
  // Function to get proper image URL
export const getImageUrl = (imageUrl: string | null | undefined): string => {
    if (!imageUrl) {
      return '/static/media/placeholder-car.jpg'; // Use a different placeholder name
    }
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    // If it starts with /media/, assume it's from your backend
    if (imageUrl.startsWith('/media/')) {
      return `http://127.0.0.1:8000${imageUrl}`;
    }
    
    // If it's just a filename or relative path
    return `http://127.0.0.1:8000/media/${imageUrl}`;
  };