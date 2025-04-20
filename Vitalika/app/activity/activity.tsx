import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { CircleCheck as CheckCircle2, RefreshCcw } from 'lucide-react-native';
import { FeedbackModal } from '../../components/activity/FeedbackModal';
import { ChangeActivityModal } from '../../components/activity/ChangeActivityModal';

export default function ActivityScreen() {
  const router = useRouter();
  const [videoCompleted, setVideoCompleted] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showChangeActivity, setShowChangeActivity] = useState(false);

  // Example video URL - replace with your actual video URL
  const videoUrl = 'https://www.youtube.com/embed/dQw4w9WgXcQ';

  const handleVideoProgress = (event) => {
    const data = JSON.parse(event.nativeEvent.data);
    if (data.type === 'videoEnded') {
      setVideoCompleted(true);
    }
  };

  const handleComplete = () => {
    setShowFeedback(true);
  };

  const handleFeedbackSubmit = () => {
    setShowFeedback(false);
    router.back();
  };

  const handleChangeActivity = () => {
    setShowChangeActivity(true);
  };

  const injectedJavaScript = `
    let player;
    function onYouTubeIframeAPIReady() {
      player = new YT.Player('player', {
        events: {
          'onStateChange': function(event) {
            if (event.data === YT.PlayerState.ENDED) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'videoEnded' }));
            }
          }
        }
      });
    }
  `;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Grounding y respiración</Text>
      </View>

      <View style={styles.videoContainer}>
        <WebView
          source={{
            html: `
              <!DOCTYPE html>
              <html>
                <body style="margin:0">
                  <div id="player" style="width:100%;height:100%">
                    <iframe 
                      width="100%" 
                      height="100%" 
                      src="${videoUrl}?enablejsapi=1" 
                      frameborder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                    ></iframe>
                  </div>
                  <script src="https://www.youtube.com/iframe_api"></script>
                </body>
              </html>
            `,
          }}
          style={styles.video}
          injectedJavaScript={injectedJavaScript}
          onMessage={handleVideoProgress}
          javaScriptEnabled={true}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.description}>
          En esta actividad, aprenderás técnicas de respiración mientras te conectas con la naturaleza.
          Sigue las instrucciones del video y toma el tiempo necesario para completar el ejercicio.
        </Text>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.changeButton]}
            onPress={handleChangeActivity}
          >
            <RefreshCcw size={24} color="#d46294" />
            <Text style={styles.changeButtonText}>Cambiar Actividad</Text>
          </Pressable>

          <Pressable
            style={[
              styles.button,
              styles.completeButton,
              !videoCompleted && styles.buttonDisabled,
            ]}
            onPress={handleComplete}
            disabled={!videoCompleted}
          >
            <CheckCircle2 size={24} color={videoCompleted ? '#ffffff' : '#999999'} />
            <Text style={[
              styles.completeButtonText,
              !videoCompleted && styles.buttonTextDisabled,
            ]}>
              Completar
            </Text>
          </Pressable>
        </View>
      </View>

      <FeedbackModal
        visible={showFeedback}
        onSubmit={handleFeedbackSubmit}
        onClose={() => setShowFeedback(false)}
      />

      <ChangeActivityModal
        visible={showChangeActivity}
        onClose={() => setShowChangeActivity(false)}
        onConfirm={() => {
          setShowChangeActivity(false);
          setShowFeedback(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
  },
  videoContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#000000',
  },
  video: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  changeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#d46294',
  },
  completeButton: {
    backgroundColor: '#66ca95',
  },
  buttonDisabled: {
    backgroundColor: '#e0e0e0',
    borderWidth: 0,
  },
  changeButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#d46294',
  },
  completeButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#ffffff',
  },
  buttonTextDisabled: {
    color: '#999999',
  },
});