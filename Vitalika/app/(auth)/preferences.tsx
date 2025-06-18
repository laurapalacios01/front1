import { Pressable, View, Text, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FlatList, {ScaleDecorator,} from 'react-native-draggable-flatlist';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { useEffect } from 'react';
import { API_URL } from '../../config';
import { ActivityIndicator } from 'react-native';


const preferenciasIniciales = [
  { key: '1', label: 'Yoga', image: require('../../assets/images/yoga.jpg'), texto: 'yoga' },
  { key: '2', label: 'Pilates', image: require('../../assets/images/pilates.jpg'), texto: 'pilates'  },
  { key: '3', label: 'Movilidad', image: require('../../assets/images/movilidad.jpeg'), texto: 'movilidad'  },
  { key: '4', label: 'Meditación', image: require('../../assets/images/meditacion.jpg'), texto: 'meditacion'  },
  { key: '5', label: 'Entrenamiento funcional y fuerza', image: require('../../assets/images/funcional.jpeg'), texto: 'entrenamiento funcional y fuerza'  },
  { key: '6', label: 'Imaginería', image: require('../../assets/images/imagineria.jpeg'), texto: 'imagineria'  },
  { key: '7', label: 'Alimentación saludable', image: require('../../assets/images/alimentacion.jpg'), texto: 'alimentacion saludable'  },
  { key: '8', label: 'Grounding', image: require('../../assets/images/grounding.jpg'), texto: 'grounding'  },
  { key: '9', label: 'Danza', image: require('../../assets/images/danza.jpg'), texto: 'danza'  },
  { key: '10', label: 'Juego', image: require('../../assets/images/juego.jpeg'), texto: 'juego'  },
];

type Preferencia = {
  key: string;
  label: string;
  image: any;
  texto: string;
}; 

export default function PreferenciasView() {
    const [data, setData] = useState<Preferencia[]>(preferenciasIniciales);
    const router = useRouter();
    const [token, setToken] = useState<string>(''); 
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      const getToken = async () => {
          const savedToken = await AsyncStorage.getItem('token'); 
          setToken(savedToken || '');  
      };

      getToken();
    }, []);

    const handleEnviar = async () => {
      if (!token) {
        alert("Error: No se encontró el token. Por favor, vuelve a iniciar sesión.");
        return;
      }

      setLoading(true);

      try {
        for (let i = 0; i < data.length; i++) {
          const item = data[i];
    
          const response = await fetch(`${API_URL}/preferences`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              area: item.texto,
              preference_rank: i + 1,
            }),
          });
    
          if (!response.ok) {
            const errorData = await response.json();
            console.error('Error response:', errorData);
            throw new Error(`Error al guardar preferencia ${item.label}`);
          }
          else{
            //console.log('area', item.texto, ':', i + 1)
            //console.log(response.body)
          }

          await new Promise(resolve => setTimeout(resolve, 250)); 
        }
    
        //console.log('Todas las preferencias guardadas correctamente');
        router.replace('/(tabs)');
      } catch (error) {
        console.error('Error al guardar preferencias:', error);
        alert('Ocurrió un error al guardar tus preferencias.');
      } finally {
        setLoading(false);
      }
    };
    
  

    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.titulo}>Ordena tus preferencias</Text>
        <Text style={styles.subtitulo}>Arrastra para ordenar de la más a la menos preferida</Text>
  
        <FlatList
          data={data}
          onDragEnd={({ data }) => setData(data)}
          keyExtractor={(item) => item.key}
          renderItem={({ item, drag}) => (
            <ScaleDecorator>
              <Pressable
                onLongPress={drag}
                style={[styles.itemShadow]}
              >
                <ImageBackground
                  source={item.image}
                  imageStyle={styles.imageBackground}
                  style={styles.itemContent}
                >
                  <View style={styles.overlay} />
                  <Text style={styles.index}>{data.indexOf(item) + 1}.</Text>
                  <Text style={styles.itemText}>{item.label}</Text>
                </ImageBackground>
              </Pressable>
            </ScaleDecorator>
          )}
        />
        <Pressable style={styles.boton} onPress={handleEnviar}>
          <Text style={styles.botonTexto}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botonTexto}>Crear cuenta</Text>
          )}
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: wp('5%'),
    paddingTop: hp('3%'),
  },
  titulo: {
    fontSize: wp('5.5%'),
    fontWeight: '700',
    color: '#4771b7',
    marginBottom: hp('1%'),
  },
  subtitulo: {
    fontSize: wp('4%'),
    color: '#6B7280',
    marginBottom: hp('1.5%'),
  },
  itemShadow: {
    marginBottom: hp('1.5%'),
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    backgroundColor: '#fff',
    width: wp('90%'),
    alignSelf: 'center',
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp('1.5%'),
    height: hp('5.7%'),
    width: wp('90%'),
    alignSelf: 'center',
    position: 'relative',
  },
  imageBackground: {
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  index: {
    fontSize: wp('5%'),
    fontWeight: 'bold',
    color: '#111',
    width: wp('10%'),
    textAlign: 'right',
    marginRight: wp('3%'),
  },
  itemText: {
    fontSize: wp('4.5%'),
    fontWeight: '600',
    color: '#111',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  boton: {
    backgroundColor: '#66ca95',
    padding: hp('2%'),
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: hp('5%'),
    width: wp('90%'),
    alignSelf: 'center',
  },
  botonTexto: {
    color: '#fff',
    fontWeight: '600',
    fontSize: wp('4%'),
  },
});
  
