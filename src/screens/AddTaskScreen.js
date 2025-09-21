import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Alert, 
  TouchableOpacity, 
  Platform, 
  KeyboardAvoidingView, 
  SafeAreaView 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddTaskScreen({ navigation, route }) {
  // Estado para o texto da tarefa
  const [taskText, setTaskText] = useState('');
  
  // Estado para a data/hora da tarefa
  const [taskDate, setTaskDate] = useState(new Date());
  
  // Controla se o DateTimePicker está visível
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Recebe a tarefa que está sendo editada (se houver)
  const taskToEdit = route.params?.taskToEdit;

  // Ao carregar a tela, preenche campos caso seja edição
  useEffect(() => {
    if (taskToEdit) {
      setTaskText(taskToEdit.text);
      if (taskToEdit.date) setTaskDate(new Date(taskToEdit.date));
    }
  }, [taskToEdit]);

  // Atualiza data/hora escolhida pelo usuário
  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || taskDate;
    setShowDatePicker(Platform.OS === 'ios');
    setTaskDate(currentDate);
  };

  // Salva a tarefa (novo ou editado)
  const handleSaveTask = async () => {
    if (taskText.trim() === '') {
      Alert.alert('Erro', 'Por favor, digite uma tarefa.');
      return;
    }

    try {
      const storedTasks = await AsyncStorage.getItem('@tasks');
      let tasksArray = storedTasks ? JSON.parse(storedTasks) : [];

      if (taskToEdit) {
        // Atualiza tarefa existente
        const updatedTasks = tasksArray.map(task =>
          task.id === taskToEdit.id ? { ...task, text: taskText, date: taskDate.toISOString() } : task
        );
        await AsyncStorage.setItem('@tasks', JSON.stringify(updatedTasks));
        Alert.alert('Sucesso', 'Tarefa editada!');
      } else {
        // Cria nova tarefa
        const newTask = {
          id: Date.now().toString(),
          text: taskText,
          completed: false,
          date: taskDate.toISOString(),
        };
        tasksArray.push(newTask);
        await AsyncStorage.setItem('@tasks', JSON.stringify(tasksArray));
        Alert.alert('Sucesso', 'Tarefa adicionada!');
      }

      // Volta para a tela anterior (HomeScreen)
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar a tarefa.');
      console.error(e);
    }
  };

  // Formata data em português
  const getFormattedDate = (date) => {
    const monthNames = [
      "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
      "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
    ];
    return `${date.getDate()} de ${monthNames[date.getMonth()]} de ${date.getFullYear()}`;
  };

  // Formata hora (HH:MM)
  const getFormattedTime = (date) => 
    `${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Text style={styles.header}>
          {taskToEdit ? 'Editar Tarefa' : 'Adicionar Tarefa'}
        </Text>

        {/* Campo de texto da tarefa */}
        <TextInput
          style={styles.input}
          placeholder="Digite sua tarefa"
          value={taskText}
          onChangeText={setTaskText}
        />

        {/* Botão para mostrar DateTimePicker */}
        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
          <Text style={styles.dateText}>
            {`Vencimento: ${getFormattedDate(taskDate)} ${getFormattedTime(taskDate)}`}
          </Text>
        </TouchableOpacity>

        {/* DateTimePicker */}
        {showDatePicker && (
          <DateTimePicker
            value={taskDate}
            mode="datetime"
            is24Hour={true}
            display="default"
            onChange={onDateChange}
            locale='pt-BR'
          />
        )}

        {/* Botão de salvar */}
        <Button
          title="Salvar Tarefa"
          onPress={handleSaveTask}
          style={{ marginTop: 20, width: '100%' }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-start', // evita que fique tudo no meio
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 10,
    textAlign: 'center',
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
  dateText: {
    fontSize: 16,
    color: '#007AFF',
  },
});
