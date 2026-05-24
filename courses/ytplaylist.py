import yt_dlp

def download_playlist(playlist_url):
    # Options for the downloader
    ydl_opts = {
        # 'best' selects the best quality available that contains both video and audio.
        # If you have FFmpeg installed, you can use 'bestvideo+bestaudio/best' for higher quality.
        'format': 'best',
        
        # Output template: saves files to a 'downloads' folder with the video title
        'outtmpl': '%(title)s.%(ext)s',
        
        # Ignores errors (e.g., if one video in the playlist is private/deleted)
        'ignoreerrors': True,
        
        # strictly ensures we treat the URL as a playlist
        'yes_playlist': True,
        
        # Optional: Define how many retries if a fragment fails
        'retries': 10,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            print(f"Starting download for: {playlist_url}")
            ydl.download([playlist_url])
            print("\nDownload complete!")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    # Replace this string with your actual YouTube playlist URL
    playlist_link = "https://youtube.com/playlist?list=PLQlI5m713h7uP2qomxQTqecHAhfMpBgId&si=yMwYXg7dENxtWf8o"
    
    download_playlist(playlist_link)
