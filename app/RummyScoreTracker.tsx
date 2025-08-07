import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Define the Player type
interface Player {
  id: string;
  name: string;
  score: number;
  isLost: boolean;
}

export default function RummyScoreTracker() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState<string>('');
  const [pointsToAdd, setPointsToAdd] = useState<string>('');

  // Add new player
  const addPlayer = (): void => {
    if (newPlayerName.trim() === '') {
      Alert.alert('Error', 'Please enter a player name');
      return;
    }

    if (players.some(player => player.name.toLowerCase() === newPlayerName.toLowerCase())) {
      Alert.alert('Error', 'Player name already exists');
      return;
    }

    const newPlayer: Player = {
      id: Date.now().toString(),
      name: newPlayerName.trim(),
      score: 0,
      isLost: false
    };

    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
  };

  // Add points to a player
  const addPoints = (playerId: string): void => {
    const points = parseInt(pointsToAdd);
    
    if (isNaN(points) || points <= 0) {
      Alert.alert('Error', 'Please enter a valid positive number');
      return;
    }

    setPlayers(players.map(player => {
      if (player.id === playerId && !player.isLost) {
        const newScore = player.score + points;
        return {
          ...player,
          score: newScore,
          isLost: newScore >= 240
        };
      }
      return player;
    }));

    setPointsToAdd('');
  };

  // Reset all scores
  const resetGame = (): void => {
    Alert.alert(
      'Reset Game',
      'Are you sure you want to reset all scores?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          onPress: () => setPlayers(players.map(player => ({ 
            ...player, 
            score: 0, 
            isLost: false 
          })))
        }
      ]
    );
  };

  // Remove player
  const removePlayer = (playerId: string): void => {
    Alert.alert(
      'Remove Player',
      'Are you sure you want to remove this player?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          onPress: () => setPlayers(players.filter(player => player.id !== playerId))
        }
      ]
    );
  };

  const renderPlayer = ({ item }: { item: Player }) => (
    <View className={`p-4 m-2 rounded-lg border-2 ${
      item.isLost ? 'bg-red-100 border-red-400' : 'bg-white border-gray-300'
    }`}>
      <View className="flex-row justify-between items-center mb-2">
        <Text className={`text-lg font-bold ${
          item.isLost ? 'text-red-600' : 'text-gray-800'
        }`}>
          {item.name}
        </Text>
        <TouchableOpacity
          onPress={() => removePlayer(item.id)}
          className="bg-red-500 px-3 py-1 rounded"
        >
          <Text className="text-white text-sm">Remove</Text>
        </TouchableOpacity>
      </View>
      
      <View className="flex-row justify-between items-center">
        <Text className={`text-2xl font-bold ${
          item.isLost ? 'text-red-600' : 'text-blue-600'
        }`}>
          Score: {item.score}
        </Text>
        
        {item.isLost ? (
          <View className="bg-red-500 px-4 py-2 rounded">
            <Text className="text-white font-bold">LOST</Text>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => addPoints(item.id)}
            className="bg-green-500 px-4 py-2 rounded"
            disabled={pointsToAdd === '' || isNaN(parseInt(pointsToAdd)) || parseInt(pointsToAdd) <= 0}
          >
            <Text className="text-white font-bold">Add Points</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {!item.isLost && (
        <View className="mt-2">
          <Text className="text-sm text-gray-600">
            Remaining: {240 - item.score} points until lost
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView 
        className="flex-1" 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View className="flex-1 px-4 pt-4">
          {/* Header */}
          <Text className="text-3xl font-bold text-center text-blue-600 mb-6">
            Rummy Score Tracker
          </Text>

          {/* Add New Player Section */}
          <View className="bg-white p-4 rounded-lg shadow mb-4">
            <Text className="text-lg font-semibold mb-2">Add New Player</Text>
            <View className="flex-row">
              <TextInput
                className="flex-1 border border-gray-300 rounded-l px-3 py-2"
                placeholder="Enter player name"
                value={newPlayerName}
                onChangeText={setNewPlayerName}
                onSubmitEditing={addPlayer}
                returnKeyType="done"
              />
              <TouchableOpacity
                onPress={addPlayer}
                className="bg-blue-500 px-4 py-2 rounded-r"
              >
                <Text className="text-white font-bold">Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Points Input Section */}
          {players.length > 0 && (
            <View className="bg-white p-4 rounded-lg shadow mb-4">
              <Text className="text-lg font-semibold mb-2">Add Points</Text>
              <TextInput
                className="border border-gray-300 rounded px-3 py-2"
                placeholder="Enter points to add"
                value={pointsToAdd}
                onChangeText={setPointsToAdd}
                keyboardType="numeric"
                returnKeyType="done"
              />
            </View>
          )}

          {/* Reset Button */}
          {players.length > 0 && (
            <TouchableOpacity
              onPress={resetGame}
              className="bg-orange-500 py-3 rounded-lg mb-4"
            >
              <Text className="text-white font-bold text-center">Reset Game</Text>
            </TouchableOpacity>
          )}

          {/* Game Stats */}
          {players.length > 0 && (
            <View className="bg-blue-50 p-3 rounded-lg mb-4">
              <Text className="text-sm text-blue-800 text-center">
                Total Players: {players.length} | Active: {players.filter(p => !p.isLost).length} | Lost: {players.filter(p => p.isLost).length}
              </Text>
            </View>
          )}

          {/* Players List */}
          {players.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-gray-500 text-lg">No players added yet</Text>
              <Text className="text-gray-400 text-sm mt-2">
                Add players to start tracking scores
              </Text>
            </View>
          ) : (
            <FlatList
              data={players}
              renderItem={renderPlayer}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}