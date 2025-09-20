import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../components/Button';
import { useFonts } from 'expo-font';

export default function HomeScreen({ navigation }) {
  // 'tasks' armazena a lista de tarefas. 'setTasks' é a função para atualizar a lista.
  const [tasks, setTasks] = useState([]);
  // 'filter' armazena o filtro de exibição atual ('all', 'completed', 'pending').
  const [filter, setFilter] = useState('all');

  // 'useFonts' carrega uma fonte externa. O aplicativo espera o carregamento para exibir a tela.
  const [fontsLoaded] = useFonts({
    'AntDesign': require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/AntDesign.ttf'),
  });

  // Função assíncrona para carregar as tarefas salvas no AsyncStorage.
  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('@tasks');
      if (storedTasks !== null) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (e) {
      console.error('Falha ao carregar as tarefas.', e);
    }
  };
  
  // Função para limpar todas as tarefas salvas.
  const clearTasks = async () => {
    try {
      await AsyncStorage.clear();
      setTasks([]);
      console.log('AsyncStorage limpo!');
    } catch (e) {
      console.error('Falha ao limpar o AsyncStorage.', e);
    }
  };

  // Função para excluir uma tarefa específica.
  const handleDeleteTask = async (taskId) => {
    // Cria uma nova lista sem a tarefa que tem o 'taskId' correspondente.
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    setTasks(updatedTasks);
    // Salva a nova lista no armazenamento local.
    await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
    Alert.alert('Sucesso', 'Tarefa excluída!');
  };

  // Função para marcar ou desmarcar uma tarefa como concluída.
  const handleToggleComplete = async (taskId) => {
    // Mapeia a lista, encontrando a tarefa certa e invertendo seu status 'completed'.
    const updatedTasks = tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
  };
  
  // Função que filtra a lista de tarefas com base no estado 'filter'.
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') {
      return task.completed;
    }
    if (filter === 'pending') {
      return !task.completed;
    }
    return true; // Retorna todas as tarefas se o filtro for 'all'.
  });

  // O useEffect executa a função 'loadTasks' sempre que a tela é focada, garantindo que a lista esteja atualizada.
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadTasks();
    });
    return unsubscribe;
  }, [navigation]);

  // Exibe uma tela de carregamento enquanto as fontes estão sendo carregadas.
  if (!fontsLoaded) {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Carregando...</Text>
        </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Minhas Tarefas</Text>
      
      {/* Botões de filtro */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          onPress={() => setFilter('all')}
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
        >
          <Text style={styles.filterButtonText}>Todas</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('completed')}
          style={[styles.filterButton, filter === 'completed' && styles.activeFilter]}
        >
          <Text style={styles.filterButtonText}>Concluídas</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('pending')}
          style={[styles.filterButton, filter === 'pending' && styles.activeFilter]}
        >
          <Text style={styles.filterButtonText}>Pendentes</Text>
        </TouchableOpacity>
      </View>

      {/* FlatList para renderizar a lista de tarefas de forma eficiente */}
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          return (
            // A TouchableOpacity principal gerencia o toque no item para marcar/excluir.
            <TouchableOpacity 
              onPress={() => handleToggleComplete(item.id)} // Toque rápido marca como concluída.
              onLongPress={() => handleDeleteTask(item.id)} // Toque longo exclui a tarefa.
              style={styles.taskItem}
            >
              <View style={styles.taskTextContainer}>
                {/* Condicionalmente renderiza o ✓ se a tarefa estiver concluída. */}
                {item.completed && (
                  <Text style={styles.checkIcon}>✓</Text>
                )}
                {/* O texto da tarefa, com um estilo diferente se estiver concluída. */}
                <Text style={[styles.taskText, item.completed && styles.completedText]}>
                  {item.text}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        style={styles.list}
        // Exibe uma mensagem se não houver tarefas na lista.
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>Nenhuma tarefa cadastrada.</Text>
        )}
      />

      {/* Botão de adicionar nova tarefa, que navega para a tela 'AddTask'. */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddTask')}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* Botão para limpar todas as tarefas. */}
      <Button title="Limpar Tarefas" onPress={clearTasks} />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  list: {
    width: '100%',
  },
  taskItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderColor: '#ddd',
    borderWidth: 1,
  },
  taskTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskText: {
    fontSize: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 50,
  },
  addButton: {
    position: 'absolute',
    bottom: 80,
    left: 30,
    backgroundColor: '#007AFF',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 30,
    lineHeight: 60,
    textAlign: 'center',
  },
  completedText: {
    textDecorationLine: 'line-through', // Adiciona a linha riscada.
    color: '#888',
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    width: '100%',
  },
  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  filterButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  activeFilter: {
    backgroundColor: '#007AFF',
  },
  checkIcon: {
    fontSize: 20,
    color: '#007AFF', // Cor azul para o ícone.
    marginRight: 8,
  },
});