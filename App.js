import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import AddTaskScreen from './src/screens/AddTaskScreen';

// Cria o navegador Stack
const Stack = createStackNavigator();

export default function App() {
  return (
    // Container principal de navegação
    <NavigationContainer>
      {/* O Stack.Navigator gerencia a pilha de telas */}
      <Stack.Navigator initialRouteName="Home">
        {/* Tela principal, que exibe a lista de tarefas */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Minhas Tarefas' }}
        />
        {/* Tela para adicionar ou editar uma tarefa */}
        <Stack.Screen
          name="AddTask"
          component={AddTaskScreen}
          options={{ title: 'Adicionar Tarefa' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}