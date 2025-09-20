import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../components/Button';

export default function AddTaskScreen({ navigation, route }) {
  // Estado para o texto da tarefa
  const [taskText, setTaskText] = useState('');
  
  // Pega a tarefa a ser editada dos parâmetros de navegação, se houver
  const taskToEdit = route.params?.taskToEdit;
  
  // useEffect para preencher o input se a tela for para edição
  useEffect(() => {
    if (taskToEdit) {
      setTaskText(taskToEdit.text);
    }
  }, [taskToEdit]);

  // Função para salvar a tarefa
  const handleSaveTask = async () => {
    if (taskText.trim() === '') {
      Alert.alert('Erro', 'Por favor, digite uma tarefa.');
      return;
    }

    try {
      const storedTasks = await AsyncStorage.getItem('@tasks');
      let tasksArray = storedTasks ? JSON.parse(storedTasks) : [];
      
      if (taskToEdit) {
        // Se for uma edição, atualiza a tarefa existente
        const updatedTasks = tasksArray.map(task =>
          task.id === taskToEdit.id ? { ...task, text: taskText } : task
        );
        await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
        Alert.alert('Sucesso', 'Tarefa editada!');
      } else {
        // Se for uma nova tarefa, cria uma nova
        const newTask = {
          id: Date.now().toString(),
          text: taskText,
          completed: false,
        };
        tasksArray.push(newTask);
        await AsyncStorage.setItem('@tasks', JSON.stringify(tasksArray));
        Alert.alert('Sucesso', 'Tarefa adicionada!');
      }

      // Volta para a tela principal
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar a tarefa.');
    }
  };

  return (
    <View style={styles.container}>
      {/* O título muda dependendo se é uma nova tarefa ou edição */}
      <Text style={styles.header}>
        {taskToEdit ? 'Editar Tarefa' : 'Adicionar Tarefa'}
      </Text>
      
      <TextInput
        style={styles.input}
        placeholder="Digite sua nova tarefa aqui"
        value={taskText}
        onChangeText={setTaskText}
      />
      
      <Button
        title="Salvar Tarefa"
        onPress={handleSaveTask}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
});