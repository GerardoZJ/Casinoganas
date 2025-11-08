// ProfileScreen.tsx - ACTUALIZADO CON BALANCE

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Text,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Input } from "../../components/ui/Input";
import { Avatar } from "../../components/ui/Avatar";
import { useAuth } from "../../context/AuthContext";
import { updateUserProfile, getUserBalance, addCredits } from "../../Apis/supabase";

const { width, height } = Dimensions.get("window");

const ProfileScreen = ({ navigation }: any) => {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.username || "");
  const [avatar, setAvatar] = useState(user?.avatar_url || "");
  const [balance, setBalance] = useState(0);
  const [totalWinnings, setTotalWinnings] = useState(0);
  const [gamesPlayed, setGamesPlayed] = useState(0);
  const [biggestWin, setBiggestWin] = useState(0);
  const [loading, setLoading] = useState(true);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const avatarScale = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const statsSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadUserData();
    startAnimations();
  }, []);

  // Recargar datos cuando la pantalla obtiene focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      if (user?.id) {
        const data = await getUserBalance(user.id);
        setBalance(data.balance || 0);
        setTotalWinnings(data.total_winnings || 0);
        setGamesPlayed(data.total_games_played || 0);
        setBiggestWin(data.biggest_win || 0);
      }
    } catch (error: any) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.parallel([
      Animated.timing(statsOpacity, {
        toValue: 1,
        duration: 1000,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.spring(statsSlide, {
        toValue: 0,
        tension: 50,
        friction: 7,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 30000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(avatarScale, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(avatarScale, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  };

  const handleSave = async () => {
    try {
      if (user?.id) {
        await updateUserProfile(user.id, { username: name, avatar_url: avatar });
        await refreshUser();
        Alert.alert("Éxito", "Perfil actualizado");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  const handleAddCredits = async () => {
    Alert.alert(
      "Agregar Créditos",
      "¿Cuántos créditos deseas agregar?",
      [
        {
          text: "$100",
          onPress: async () => {
            try {
              if (user?.id) {
                await addCredits(user.id, 100);
                await loadUserData();
                Alert.alert("Éxito", "Se agregaron $100 a tu balance");
              }
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          }
        },
        {
          text: "$500",
          onPress: async () => {
            try {
              if (user?.id) {
                await addCredits(user.id, 500);
                await loadUserData();
                Alert.alert("Éxito", "Se agregaron $500 a tu balance");
              }
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          }
        },
        {
          text: "$1000",
          onPress: async () => {
            try {
              if (user?.id) {
                await addCredits(user.id, 1000);
                await loadUserData();
                Alert.alert("Éxito", "Se agregaron $1000 a tu balance");
              }
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          }
        },
        { text: "Cancelar", style: "cancel" }
      ]
    );
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        {/* Fondo animado */}
        <Animated.View
          style={[
            styles.backgroundGradient,
            { transform: [{ rotate }] },
          ]}
        >
          <LinearGradient
            colors={["#FFD700", "#8B00FF", "#FF4500", "#FFD700"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        </Animated.View>

        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFillObject} />

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <KeyboardAvoidingView behavior="padding">
            {/* Header */}
            <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <BlurView intensity={20} tint="dark" style={styles.backButtonBlur}>
                  <Ionicons name="arrow-back" size={24} color="#FFD700" />
                </BlurView>
              </TouchableOpacity>

              <Text style={styles.headerTitle}>Mi Perfil VIP</Text>

              <TouchableOpacity 
                style={styles.settingsButton} 
                activeOpacity={0.7}
                onPress={() => navigation.navigate("Settings")}
              >
                <BlurView intensity={20} tint="dark" style={styles.backButtonBlur}>
                  <Ionicons name="settings-outline" size={24} color="#FFD700" />
                </BlurView>
              </TouchableOpacity>
            </Animated.View>

            {/* Avatar Section */}
            <Animated.View
              style={[
                styles.avatarSection,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim },
                  ],
                },
              ]}
            >
              <Animated.View style={{ transform: [{ scale: avatarScale }] }}>
                <View style={styles.avatarContainer}>
                  <LinearGradient
                    colors={["#FFD700", "#FFA500"]}
                    style={styles.avatarGradient}
                  >
                    <Avatar uri={avatar} onChange={setAvatar} />
                  </LinearGradient>
                  <TouchableOpacity style={styles.editAvatarButton} activeOpacity={0.8}>
                    <LinearGradient
                      colors={["#FFD700", "#FFA500"]}
                      style={styles.editAvatarGradient}
                    >
                      <Ionicons name="camera" size={20} color="#0b0b0b" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </Animated.View>

              <Text style={styles.userName}>{name || user?.email || "Usuario VIP"}</Text>
              <View style={styles.vipBadge}>
                <LinearGradient
                  colors={["#FFD700", "#FFA500"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.vipBadgeGradient}
                >
                  <Ionicons name="diamond" size={16} color="#0b0b0b" />
                  <Text style={styles.vipBadgeText}>MIEMBRO VIP</Text>
                </LinearGradient>
              </View>
            </Animated.View>

            {/* Stats Cards - ACTUALIZADAS CON DATOS REALES */}
            <Animated.View
              style={[
                styles.statsContainer,
                {
                  opacity: statsOpacity,
                  transform: [{ translateY: statsSlide }],
                },
              ]}
            >
              <BlurView intensity={40} tint="dark" style={styles.statsBlur}>
                <View style={styles.statItem}>
                  <Ionicons name="wallet" size={28} color="#FFD700" />
                  <Text style={styles.statValue}>${balance.toFixed(2)}</Text>
                  <Text style={styles.statLabel}>Balance</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="trophy" size={28} color="#4ecca3" />
                  <Text style={styles.statValue}>${totalWinnings.toFixed(0)}</Text>
                  <Text style={styles.statLabel}>Ganancias</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="game-controller" size={28} color="#8B00FF" />
                  <Text style={styles.statValue}>{gamesPlayed}</Text>
                  <Text style={styles.statLabel}>Jugadas</Text>
                </View>
              </BlurView>
            </Animated.View>

            {/* Mayor Premio */}
            <Animated.View
              style={[
                styles.biggestWinContainer,
                {
                  opacity: statsOpacity,
                  transform: [{ translateY: statsSlide }],
                },
              ]}
            >
              <BlurView intensity={40} tint="dark" style={styles.biggestWinBlur}>
                <Ionicons name="star" size={32} color="#FFD700" />
                <View style={styles.biggestWinInfo}>
                  <Text style={styles.biggestWinLabel}>Mayor Premio</Text>
                  <Text style={styles.biggestWinValue}>${biggestWin.toFixed(2)}</Text>
                </View>
                <Ionicons name="trophy" size={32} color="#FFA500" />
              </BlurView>
            </Animated.View>

            {/* Botón Agregar Créditos */}
            <TouchableOpacity onPress={handleAddCredits} activeOpacity={0.9}>
              <BlurView intensity={40} tint="dark" style={styles.addCreditsButton}>
                <LinearGradient
                  colors={["#4ecca3", "#2ecc71"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.addCreditsGradient}
                >
                  <Ionicons name="add-circle" size={24} color="#fff" />
                  <Text style={styles.addCreditsText}>Agregar Créditos</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>

            {/* Form Section */}
            <Animated.View
              style={[
                styles.formSection,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <BlurView intensity={40} tint="dark" style={styles.formBlur}>
                <Animated.View
                  style={[
                    styles.shimmer,
                    { transform: [{ translateX: shimmerTranslate }] },
                  ]}
                />

                <Text style={styles.formTitle}>Información Personal</Text>

                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#FFD700" style={styles.inputIcon} />
                  <Input
                    placeholder="Nombre de usuario"
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor="#888"
                    style={styles.input}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Ionicons name="mail-outline" size={20} color="#FFD700" style={styles.inputIcon} />
                  <Input
                    placeholder="Correo electrónico"
                    value={user?.email || ""}
                    editable={false}
                    placeholderTextColor="#888"
                    style={[styles.input, styles.inputDisabled]}
                  />
                </View>

                <TouchableOpacity onPress={handleSave} activeOpacity={0.9}>
                  <LinearGradient
                    colors={["#FFD700", "#FFA500"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.button}
                  >
                    <Ionicons name="save-outline" size={20} color="#0b0b0b" />
                    <Text style={styles.buttonText}>Guardar Cambios</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </BlurView>

              {/* Quick Actions */}
              <BlurView intensity={40} tint="dark" style={[styles.formBlur, styles.quickActionsSection]}>
                <Text style={styles.formTitle}>Acciones Rápidas</Text>
                <View style={styles.quickActionsList}>
                  <TouchableOpacity 
                    style={styles.quickActionItem}
                    onPress={() => navigation.navigate("SlotMachine")}
                  >
                    <View style={styles.quickActionIcon}>
                      <Ionicons name="game-controller" size={24} color="#FFD700" />
                    </View>
                    <Text style={styles.quickActionText}>Jugar Slots</Text>
                    <Ionicons name="chevron-forward" size={20} color="#888" />
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.quickActionItem}
                    onPress={() => navigation.navigate("History")}
                  >
                    <View style={styles.quickActionIcon}>
                      <Ionicons name="time" size={24} color="#8B00FF" />
                    </View>
                    <Text style={styles.quickActionText}>Ver Historial</Text>
                    <Ionicons name="chevron-forward" size={20} color="#888" />
                  </TouchableOpacity>
                </View>
              </BlurView>

              {/* Logout Button */}
              <TouchableOpacity onPress={logout} activeOpacity={0.9}>
                <BlurView intensity={40} tint="dark" style={styles.logoutButton}>
                  <Ionicons name="log-out-outline" size={20} color="#FF4500" />
                  <Text style={styles.logoutText}>Cerrar Sesión</Text>
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          </KeyboardAvoidingView>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b0b0b",
  },
  loadingText: {
    color: "#FFD700",
    fontSize: 16,
    marginTop: 15,
  },
  backgroundGradient: {
    position: "absolute",
    width: width * 2,
    height: height * 2,
    left: -width / 2,
    top: -height / 2,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
  },
  backButtonBlur: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.3)",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFD700",
  },
  settingsButton: {
    width: 44,
    height: 44,
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 20,
  },
  avatarContainer: {
    position: "relative",
  },
  avatarGradient: {
    padding: 4,
    borderRadius: 70,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  editAvatarGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#0b0b0b",
  },
  userName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 16,
  },
  vipBadge: {
    marginTop: 8,
    overflow: "hidden",
    borderRadius: 20,
  },
  vipBadgeGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  vipBadgeText: {
    color: "#0b0b0b",
    fontWeight: "bold",
    fontSize: 12,
    marginLeft: 6,
    letterSpacing: 1,
  },
  statsContainer: {
    marginHorizontal: 20,
    marginVertical: 20,
    overflow: "hidden",
    borderRadius: 20,
  },
  statsBlur: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.2)",
    overflow: "hidden",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#aaa",
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255, 215, 0, 0.2)",
  },
  biggestWinContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: "hidden",
    borderRadius: 20,
  },
  biggestWinBlur: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderWidth: 2,
    borderColor: "rgba(255, 215, 0, 0.3)",
    overflow: "hidden",
  },
  biggestWinInfo: {
    alignItems: "center",
    flex: 1,
  },
  biggestWinLabel: {
    fontSize: 14,
    color: "#aaa",
    marginBottom: 5,
  },
  biggestWinValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFD700",
  },
  addCreditsButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: "hidden",
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "rgba(78, 204, 163, 0.3)",
  },
  addCreditsGradient: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 10,
  },
  addCreditsText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  formSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  formBlur: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.2)",
    overflow: "hidden",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 100,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.1)",
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
    paddingVertical: 16,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonText: {
    color: "#0b0b0b",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  quickActionsSection: {
    marginTop: 0,
  },
  quickActionsList: {
    gap: 12,
  },
  quickActionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.1)",
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 215, 0, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  quickActionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 69, 0, 0.3)",
    overflow: "hidden",
  },
  logoutText: {
    color: "#FF4500",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});