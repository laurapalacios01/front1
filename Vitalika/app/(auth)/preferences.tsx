import { Pressable, View, Text, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DraggableFlatList, {ScaleDecorator,} from 'react-native-draggable-flatlist';
import { useState } from 'react';
import { useRouter } from 'expo-router';

const preferenciasIniciales = [
  { key: '1', label: 'Yoga', image: require('../../assets/images/yoga.jpg') },
  { key: '2', label: 'Pilates', image: require('../../assets/images/pilates.jpg') },
  { key: '3', label: 'Movilidad', image: require('../../assets/images/movilidad.jpeg') },
  { key: '4', label: 'Meditación', image: require('../../assets/images/meditacion.jpg') },
  { key: '5', label: 'Entrenamiento funcional y fuerza', image: require('../../assets/images/funcional.jpeg') },
  { key: '6', label: 'Imaginería', image: require('../../assets/images/imagineria.jpeg') },
  { key: '7', label: 'Alimentación saludable', image: require('../../assets/images/alimentacion.jpg') },
  { key: '8', label: 'Grounding', image: require('../../assets/images/grounding.jpg') },
  { key: '9', label: 'Danza', image: require('../../assets/images/danza.jpg') },
  { key: '10', label: 'Juego', image: require('../../assets/images/juego.jpeg') },
];

type Preferencia = {
  key: string;
  label: string;
  image: any;
}; 

export default function PreferenciasView() {
    const [data, setData] = useState<Preferencia[]>(preferenciasIniciales);
    const router = useRouter();
    const handleEnviar = () => {
      console.log('Preferencias ordenadas:', data.map((item) => item.label));
      router.replace('/(tabs)');
    };
  

    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.titulo}>Ordena tus preferencias</Text>
        <Text style={styles.subtitulo}>Arrastra para ordenar de la más a la menos preferida</Text>
  
        <DraggableFlatList
          data={data}
          onDragEnd={({ data }) => setData(data)}
          keyExtractor={(item) => item.key}
          renderItem={({ item, drag, isActive }) => (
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
          <Text style={styles.botonTexto}>Crear cuenta</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F9FAFB',
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    titulo: {
      fontSize: 22,
      fontWeight: '700',
      color: '#4771b7',
      height: 35,
    },
    subtitulo: {
      fontSize: 16,
      color: '#6B7280',
      marginBottom: 10,
    },
    itemShadow: {
      marginBottom: 8,
      borderRadius: 16,
      overflow: 'hidden',
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
    },
    itemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      height: 50,
      position: 'relative',
      width: '100%'

    },
    imageBackground: {
      resizeMode: 'cover',
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(255,255,255,0.75)',
    },
    index: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#111',
      width: 30,
      textAlign: 'right',
      marginRight: 12,
    },
    itemText: {
      fontSize: 18,
      fontWeight: '600',
      color: '#111',
      flexShrink: 1,
    },
    boton: {
      backgroundColor: '#66ca95',
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 20,
    },
    botonTexto: {
      color: '#fff',
      fontWeight: '600',
      fontSize: 16,
    },
  });
  
