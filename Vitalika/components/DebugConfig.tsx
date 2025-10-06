import React from 'react';
import { View, Text } from 'react-native';
import { API_URL } from '../config';

export default function DebugConfig() {
  return (
    <View style={{ padding: 20, backgroundColor: 'yellow' }}>
      <Text style={{ fontSize: 12, fontFamily: 'monospace' }}>
        DEBUG CONFIG:
      </Text>
      <Text style={{ fontSize: 10, fontFamily: 'monospace' }}>
        API_URL: {API_URL}
      </Text>
      <Text style={{ fontSize: 10, fontFamily: 'monospace' }}>
        Type: {typeof API_URL}
      </Text>
      <Text style={{ fontSize: 10, fontFamily: 'monospace' }}>
        Length: {API_URL?.length}
      </Text>
      <Text style={{ fontSize: 10, fontFamily: 'monospace' }}>
        JSON: {JSON.stringify(API_URL)}
      </Text>
    </View>
  );
}
