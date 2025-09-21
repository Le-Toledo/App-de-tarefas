import React, { useState, useEffect } from 'react';
import { 
  SafeAreaView, View, Text, StyleSheet, FlatList, TouchableOpacity, Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../components/Button';

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');

  // Carrega tarefas do AsyncStorage
  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('@tasks');
      if (storedTasks) setTasks(JSON.parse(storedTasks));
    } catch (e) {
      console.error('Falha ao carregar as tarefas', e);
    }
  };

  // Limpa todas as tarefas
  const clearTasks = async () => {
    try {
      await AsyncStorage.clear();
      setTasks([]);
      Alert.alert('Sucesso', 'Todas as tarefas foram removidas!');
    } catch (e) {
      console.error('Erro ao limpar AsyncStorage', e);
    }
  };

  // Deleta tarefa específica
  const handleDeleteTask = async (taskId) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    setTasks(updatedTasks);
    await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
    Alert.alert('Sucesso', 'Tarefa excluída!');
  };

  // Marca ou desmarca tarefa como concluída
  const handleToggleComplete = async (taskId) => {
    const updatedTasks = tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
  };

  // Filtra tarefas
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  // Formata data e hora
  const getFormattedDate = (date) => {
    const monthNames = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho",
      "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
    return `${date.getDate()} de ${monthNames[date.getMonth()]} de ${date.getFullYear()}`;
  };
  const getFormattedTime = (date) => `${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`;

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadTasks);
    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Cabeçalho */}
        <Text style={styles.header}>Minhas Tarefas</Text>

        {/* Filtros de tarefas */}
        <View style={styles.filterContainer}>
          {['all','completed','pending'].map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterButton, filter===f && styles.activeFilter]}
            >
              <Text style={[styles.filterButtonText, filter===f && styles.activeFilterText]}>
                {f==='all' ? 'Todas' : f==='completed' ? 'Concluídas' : 'Pendentes'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Lista de tarefas */}
        <FlatList
          data={filteredTasks}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('AddTask', { taskToEdit:item })}
              onLongPress={() => handleDeleteTask(item.id)}
              style={[styles.taskItem, item.completed && styles.completedTaskItem]}
            >
              <View style={styles.taskTextContainer}>
                <TouchableOpacity onPress={() => handleToggleComplete(item.id)}>
                  <Text style={[styles.checkIcon, { color: item.completed ? '#28a745':'#ccc' }]}>
                    {item.completed ? '✓':'☐'}
                  </Text>
                </TouchableOpacity>
                <Text style={[styles.taskText, item.completed && styles.completedText]}>
                  {item.text}
                </Text>
              </View>
              {item.date && (
                <Text style={styles.taskDateText}>
                  {`Vencimento: ${getFormattedDate(new Date(item.date))} ${getFormattedTime(new Date(item.date))}`}
                </Text>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>Nenhuma tarefa cadastrada.</Text>
          )}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
        {/* Botão adicionar tarefa */}
      <Button
        title="+ Adicionar Tarefa"
        onPress={() => navigation.navigate('AddTask')}
        backgroundColor="#007AFF"
        style={{ marginVertical: 10 }}
      />
      
        {/* Botão limpar todas tarefas */}
        <Button
          title="Limpar Todas Tarefas"
          onPress={clearTasks}
          backgroundColor="#dc3545"
          style={{ marginTop: 10 }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  container: {
    flex:1,
    paddingHorizontal:20,
    paddingTop:30,
  },
  header: {
    fontSize:32,
    fontWeight:'bold',
    marginBottom:20,
    textAlign:'center',
    color:'#007AFF',
  },
  filterContainer: {
    flexDirection:'row',
    justifyContent:'space-around',
    marginBottom:15,
  },
  filterButton: {
    paddingVertical:6,
    paddingHorizontal:14,
    borderRadius:20,
    backgroundColor:'#e0e0e0',
  },
  activeFilter: {
    backgroundColor:'#007AFF',
  },
  filterButtonText: {
    color:'#555',
    fontWeight:'bold',
  },
  activeFilterText: {
    color:'#fff',
  },
  taskItem: {
    backgroundColor:'#fff',
    padding:15,
    borderRadius:12,
    marginBottom:12,
    borderWidth:1,
    borderColor:'#ddd',
    shadowColor:'#000',
    shadowOffset:{ width:0, height:2 },
    shadowOpacity:0.1,
    shadowRadius:4,
    elevation:3,
  },
  completedTaskItem: {
    backgroundColor:'#e6f4ea',
  },
  taskTextContainer: {
    flexDirection:'row',
    alignItems:'center',
    marginBottom:5,
  },
  taskText: {
    fontSize:16,
    flexShrink:1,
  },
  completedText: {
    textDecorationLine:'line-through',
    color:'#888',
  },
  emptyText: {
    textAlign:'center',
    color:'#888',
    marginTop:50,
  },
  checkIcon: {
    fontSize:20,
    marginRight:8,
  },
  taskDateText: {
    fontSize:12,
    color:'#666',
    marginTop:4,
  },
  addButton: {
    position:'absolute',
    bottom:30,
    right:30,
    backgroundColor:'#007AFF',
    width:60,
    height:60,
    borderRadius:30,
    justifyContent:'center',
    alignItems:'center',
    shadowColor:'#000',
    shadowOffset:{ width:0, height:4 },
    shadowOpacity:0.3,
    shadowRadius:4,
    elevation:5,
  },
  addButtonText: {
    color:'#fff',
    fontSize:30,
    fontWeight:'bold',
    lineHeight:34,
  },
});
