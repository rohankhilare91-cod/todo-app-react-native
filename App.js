import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, Image, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();
const CATEGORIES = ['Study', 'Work', 'Personal'];

function Button({ title, onPress, active = true }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, !active && styles.buttonOff]}>
      <Text style={[styles.buttonText, !active && styles.buttonTextOff]}>{title}</Text>
    </Pressable>
  );
}

function HomeScreen({ navigation, tasks, deleteTask }) {
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? tasks : tasks.filter(t => t.category === filter);

  return (
    <View style={styles.screen}>
      <Image source={require('./assets/icon.png')} style={styles.logo} />
      <View style={styles.row}>
        {['All', ...CATEGORIES].map(c => (
          <Button key={c} title={c} active={filter === c} onPress={() => setFilter(c)} />
        ))}
      </View>
      <FlatList
        data={shown}
        keyExtractor={t => t.id}
        ListEmptyComponent={<Text style={styles.empty}>No tasks yet. Add one.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardText}>
              <Text style={styles.taskName}>{item.name}</Text>
              <Text style={styles.category}>{item.category}</Text>
            </View>
            <Pressable onPress={() => deleteTask(item.id)}>
              <Text style={styles.delete}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
      <Button title="Add task" onPress={() => navigation.navigate('Add task')} />
    </View>
  );
}

function AddScreen({ navigation, tasks, addTask }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Study');
  const [error, setError] = useState('');

  function save() {
    const value = name.trim();
    if (!value) return setError('Enter a task name.');
    if (value.length < 3) return setError('Use at least 3 characters.');
    if (tasks.some(t => t.name.toLowerCase() === value.toLowerCase())) {
      return setError('This task is already in your list.');
    }
    addTask(value, category);
    navigation.goBack();
  }

  return (
    <View style={styles.screen}>
      <TextInput
        style={styles.input}
        placeholder="Task name"
        value={name}
        onChangeText={text => { setName(text); setError(''); }}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.row}>
        {CATEGORIES.map(c => (
          <Button key={c} title={c} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>
      <Button title="Save task" onPress={save} />
    </View>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);

  const addTask = (name, category) =>
    setTasks(list => [...list, { id: Date.now().toString(), name, category }]);
  const deleteTask = id => setTasks(list => list.filter(t => t.id !== id));

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="My tasks">
          {props => <HomeScreen {...props} tasks={tasks} deleteTask={deleteTask} />}
        </Stack.Screen>
        <Stack.Screen name="Add task">
          {props => <AddScreen {...props} tasks={tasks} addTask={addTask} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, paddingBottom: 40, backgroundColor: '#fff' },
  logo: { width: 56, height: 56, alignSelf: 'center', marginBottom: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  button: { backgroundColor: '#1f5fbf', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  buttonOff: { backgroundColor: '#e8edf5' },
  buttonText: { color: '#fff', fontWeight: '600' },
  buttonTextOff: { color: '#1f2a3a' },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 10, borderRadius: 10, backgroundColor: '#f2f4f8' },
  cardText: { flex: 1 },
  taskName: { fontSize: 17, color: '#111' },
  category: { color: '#667', marginTop: 4 },
  delete: { color: '#c0392b', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#667', marginTop: 40 },
  input: { borderWidth: 1, borderColor: '#bbc', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 8 },
  error: { color: '#c0392b', marginBottom: 8 },
});