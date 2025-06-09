import { Leaf, Flower2, MessageCircle, Award, Lock } from 'lucide-react-native';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = 90;

export const calculatePositions = () => {
  const centerX = width / 2 - CIRCLE_SIZE / 2;
  const verticalGap = 140;
  const zigzagOffset = 40;

  return Array.from({ length: 30 }, (_, index) => ({
    x: centerX + (index % 2 === 0 ? -zigzagOffset : zigzagOffset),
    y: verticalGap * (index) + 50, // de arriba para abajo (sino seria 6 - index)
  }));
};

const positions = calculatePositions();

export let stages = [
  {
    id: 1,
    name: "Conexión",
    status: "active",
    color: "#4771b7",
    activities: [
      {
        id: 1,
        title: 'Meditación en la Naturaleza',
        description: 'Conecta con la naturaleza a través de la meditación guiada en un espacio al aire libre',
        icon: Leaf,
        category: 'nature',
        status: 'active',
        position: positions[6], // Start from bottom
        duration: 20,
        difficulty: 'Muy fácil',
      },
      {
        id: 2,
        title: 'Autoconocimiento',
        description: 'Explora tu mundo interior mediante ejercicios de reflexión y mindfulness',
        icon: Flower2,
        category: 'self',
        status: 'locked',
        position: positions[5],
        duration: 25,
        difficulty: 'Fácil',
      },
      {
        id: 3,
        title: 'Círculo de Compartir',
        description: 'Comparte experiencias en grupo y aprende de las vivencias de otros',
        icon: MessageCircle,
        category: 'others',
        status: 'locked',
        position: positions[4],
        duration: 30,
        difficulty: 'Fácil',
      },
      {
        id: 4,
        title: 'Baño de Bosque',
        description: 'Sumérgete en la energía del bosque con una caminata consciente',
        icon: Leaf,
        category: 'nature',
        status: 'locked',
        position: positions[3],
        duration: 45,
        difficulty: 'Intermedio',
      },
      {
        id: 5,
        title: 'Mindfulness',
        description: 'Práctica avanzada de atención plena y meditación guiada',
        icon: Flower2,
        category: 'self',
        status: 'locked',
        position: positions[2],
        duration: 35,
        difficulty: 'Intermedio',
      },
      {
        id: 6,
        title: 'Actividad Grupal',
        description: 'Ejercicios dinámicos de conexión grupal y comunicación',
        icon: MessageCircle,
        category: 'others',
        status: 'locked',
        position: positions[1],
        duration: 40,
        difficulty: 'Intermedio',
      },
      {
        id: 7,
        title: 'Ritual de Cierre',
        description: 'Completa tu primera etapa con una ceremonia especial',
        icon: Award,
        category: 'final',
        status: 'locked',
        position: positions[0],
        duration: 50,
        difficulty: 'Intermedio',
      },
    ],
  },
  {
    id: 2,
    name: "Bienestar",
    status: "locked",
    color: "#888888",
    activities: positions.map((pos, index) => ({
      id: 8 + index,
      title: 'Actividad Bloqueada',
      description: 'Completa la Etapa 1 para desbloquear',
      icon: Lock,
      category: 'locked',
      status: 'locked',
      position: pos,
      duration: 0,
      difficulty: 'Bloqueado',
    })),
  },
];

export const updateStageStatus = (stageId: number, status: string) => {
  stages = stages.map(stage => {
    if (stage.id === stageId) {
      return { ...stage, status };
    }
    return stage;
  });
};

export const updateActivityStatus = (stageId: number, activityId: number, status: string) => {
  stages = stages.map(stage => {
    if (stage.id === stageId) {
      return {
        ...stage,
        activities: stage.activities.map(activity => {
          if (activity.id === activityId) {
            return { ...activity, status };
          }
          return activity;
        }),
      };
    }
    return stage;
  });
};
