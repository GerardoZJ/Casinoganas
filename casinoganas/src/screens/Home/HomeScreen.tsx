import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { useAuth } from "../../context/AuthContext";
import {
  getUserBalance,
  addCredits,
  updateBalance,
} from "../../Apis/supabase";

const { width, height } = Dimensions.get("window");

const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const coinsAnim = useRef(new Animated.Value(0)).current;

  const card1Opacity = useRef(new Animated.Value(0)).current;
  const card2Opacity = useRef(new Animated.Value(0)).current;
  const card3Opacity = useRef(new Animated.Value(0)).current;
  const card1Slide = useRef(new Animated.Value(30)).current;
  const card2Slide = useRef(new Animated.Value(30)).current;
  const card3Slide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    const loadBalance = async () => {
      if (!user?.id) return;
      try {
        const data = await getUserBalance(user.id);
        setBalance(Number(data.balance || 0));
      } catch (e) {
        console.log("Error al cargar balance", e);
      } finally {
        setLoading(false);
      }
    };
    loadBalance();

    const unsubscribe = navigation.addListener("focus", loadBalance);
    return unsubscribe;
  }, [user?.id, navigation]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();

    Animated.stagger(150, [
      Animated.parallel([
        Animated.timing(card1Opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(card1Slide, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(card2Opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(card2Slide, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(card3Opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(card3Slide, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
      ]),
    ]).start();

    Animated.loop(Animated.timing(rotateAnim, { toValue: 1, duration: 25000, useNativeDriver: true })).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(Animated.timing(coinsAnim, { toValue: 1, duration: 3000, useNativeDriver: true })).start();
  }, []);

  const rotate = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const coinsY = coinsAnim.interpolate({ inputRange: [0, 1], outputRange: [-100, height + 100] });

  const handleDeposit = () => {
    Alert.alert("Agregar Créditos", "Selecciona una cantidad:", [
      { text: "+$100", onPress: async () => setBalance((await addCredits(user.id, 100)).balance) },
      { text: "+$500", onPress: async () => setBalance((await addCredits(user.id, 500)).balance) },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const handleWithdraw = () => {
    Alert.alert("Retirar Créditos", "Selecciona una cantidad:", [
      {
        text: "-$50",
        onPress: async () => {
          const newBal = Math.max(0, balance - 50);
          await updateBalance(user.id, newBal);
          setBalance(newBal);
        },
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Fondo animado con gradiente de casino */}
      <Animated.View style={[styles.backgroundGradient, { transform: [{ rotate }] }]}>
        <LinearGradient
          colors={["#1a0a00", "#4a1a00", "#1a0040", "#0a0a1a", "#1a0a00"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </Animated.View>

      {/* Monedas doradas cayendo */}
      {[...Array(5)].map((_, i) => (
        <Animated.View
          key={i}
          style={[
            styles.fallingCoin,
            { left: (width / 6) * (i + 1), transform: [{ translateY: coinsY }] },
          ]}
        >
          <Ionicons name="logo-bitcoin" size={32} color="#FFD700" />
        </Animated.View>
      ))}

      <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFillObject} />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View>
            <Text style={styles.greeting}>¡Bienvenido!</Text>
            <Text style={styles.userName}>{user?.username || user?.email || "Usuario VIP"}</Text>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate("Profile")} activeOpacity={0.7}>
            <BlurView intensity={30} tint="dark" style={styles.profileButton}>
              <LinearGradient
                colors={["rgba(255, 215, 0, 0.3)", "rgba(255, 165, 0, 0.2)"]}
                style={styles.profileGradient}
              >
                <Ionicons name="person" size={26} color="#FFD700" />
              </LinearGradient>
            </BlurView>
          </TouchableOpacity>
        </Animated.View>

        {/* Balance Card Premium */}
        <Animated.View
          style={[styles.balanceCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: pulseAnim }] }]}
        >
          <LinearGradient 
            colors={["#FFD700", "#FFA500", "#FF8C00"]} 
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 1 }} 
            style={styles.balanceGradient}
          >
            {/* Brillo superior */}
            <View style={styles.balanceShine} />
            
            <View style={styles.balanceContent}>
              <View>
                <Text style={styles.balanceLabel}>💎 Balance Total</Text>
                <Text style={styles.balanceAmount}>
                  {loading ? "..." : `$${balance.toFixed(2)}`}
                </Text>
                <View style={styles.balanceBadge}>
                  <Ionicons name="trending-up" size={12} color="#0a5f0a" />
                  <Text style={styles.balanceBadgeText}>VIP GOLD</Text>
                </View>
              </View>
              <View style={styles.balanceIcon}>
                <LinearGradient
                  colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.1)"]}
                  style={styles.balanceIconGradient}
                >
                  <Ionicons name="wallet" size={44} color="rgba(0,0,0,0.5)" />
                </LinearGradient>
              </View>
            </View>

            <View style={styles.balanceActions}>
              <TouchableOpacity style={styles.balanceActionButton} onPress={handleDeposit} activeOpacity={0.8}>
                <LinearGradient
                  colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.85)"]}
                  style={styles.actionButtonGradient}
                >
                  <View style={styles.actionIconCircle}>
                    <Ionicons name="add-circle" size={22} color="#FF8C00" />
                  </View>
                  <Text style={styles.balanceActionText}>Depositar</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.balanceActionDivider} />

              <TouchableOpacity style={styles.balanceActionButton} onPress={handleWithdraw} activeOpacity={0.8}>
                <LinearGradient
                  colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.85)"]}
                  style={styles.actionButtonGradient}
                >
                  <View style={styles.actionIconCircle}>
                    <Ionicons name="arrow-up-circle" size={22} color="#FF8C00" />
                  </View>
                  <Text style={styles.balanceActionText}>Retirar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* 🔥 Botón Premium Tragamonedas */}
        <Animated.View style={{ opacity: card1Opacity, transform: [{ translateY: card1Slide }] }}>
          <TouchableOpacity
            style={styles.slotButton}
            onPress={() => navigation.navigate("SlotMachine")}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={["#e60073", "#c8005f", "#aa004d"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.slotGradient}
            >
              {/* Efecto de brillo animado */}
              <View style={styles.slotShine} />
              
              <View style={styles.slotContent}>
                <View style={styles.slotIconContainer}>
                  <Ionicons name="game-controller" size={32} color="#FFD700" />
                </View>
                <View style={styles.slotTextContainer}>
                  <Text style={styles.slotTitle}>🎰 Jugar Tragamonedas</Text>
                  <Text style={styles.slotSubtitle}>¡Gira y gana premios increíbles!</Text>
                </View>
                <View style={styles.slotArrow}>
                  <Ionicons name="chevron-forward" size={28} color="rgba(255,255,255,0.8)" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Sección de Juegos Populares */}
        <Animated.View style={[styles.section, { opacity: card2Opacity, transform: [{ translateY: card2Slide }] }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="flame" size={24} color="#FF6B00" />
              <Text style={styles.sectionTitle}>Juegos Populares</Text>
            </View>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAll}>Ver Todos</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFD700" />
            </TouchableOpacity>
          </View>

          <View style={styles.gamesGrid}>
            <TouchableOpacity style={styles.gameCard} activeOpacity={0.8}>
              <LinearGradient colors={["#8B00FF", "#6a00cc"]} style={styles.gameGradient}>
                <View style={styles.gameIconBg}>
                  <Ionicons name="disc" size={36} color="#FFF" />
                </View>
                <Text style={styles.gameTitle}>Ruleta</Text>
                <Text style={styles.gameSubtitle}>Suerte al 100%</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.gameCard} activeOpacity={0.8}>
              <LinearGradient colors={["#FF0055", "#cc0044"]} style={styles.gameGradient}>
                <View style={styles.gameIconBg}>
                  <Ionicons name="albums" size={36} color="#FFF" />
                </View>
                <Text style={styles.gameTitle}>Cartas</Text>
                <Text style={styles.gameSubtitle}>Poker & Blackjack</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.gameCard} activeOpacity={0.8}>
              <LinearGradient colors={["#00D4FF", "#00a8cc"]} style={styles.gameGradient}>
                <View style={styles.gameIconBg}>
                  <Ionicons name="diamond" size={36} color="#FFF" />
                </View>
                <Text style={styles.gameTitle}>Slots</Text>
                <Text style={styles.gameSubtitle}>Jackpot Premium</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.gameCard} activeOpacity={0.8}>
              <LinearGradient colors={["#FFD700", "#FFA500"]} style={styles.gameGradient}>
                <View style={styles.gameIconBg}>
                  <Ionicons name="trophy" size={36} color="#FFF" />
                </View>
                <Text style={styles.gameTitle}>Casino</Text>
                <Text style={styles.gameSubtitle}>Juegos en vivo</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Promoción Destacada */}
        <Animated.View style={[styles.section, { opacity: card3Opacity, transform: [{ translateY: card3Slide }] }]}>
          <TouchableOpacity style={styles.promoCard} activeOpacity={0.8}>
            <LinearGradient 
              colors={["#FF6B00", "#FF4500"]} 
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.promoGradient}
            >
              <View style={styles.promoShine} />
              <View style={styles.promoContent}>
                <View style={styles.promoIcon}>
                  <Ionicons name="gift" size={40} color="#FFD700" />
                </View>
                <View style={styles.promoText}>
                  <Text style={styles.promoTitle}>🎁 Bono de Bienvenida</Text>
                  <Text style={styles.promoDescription}>Duplica tu primer depósito al 100%</Text>
                  <View style={styles.promoBadge}>
                    <Text style={styles.promoBadgeText}>NUEVO</Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={28} color="rgba(255,255,255,0.9)" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Acceso Rápido */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="flash" size={22} color="#FFD700" />
              <Text style={styles.sectionTitle}>Acceso Rápido</Text>
            </View>
          </View>

          <View style={styles.quickAccessGrid}>
            <TouchableOpacity style={styles.quickAccessCard} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={styles.quickAccessBlur}>
                <LinearGradient
                  colors={["rgba(139, 0, 255, 0.3)", "rgba(106, 0, 204, 0.2)"]}
                  style={styles.quickAccessGradient}
                >
                  <View style={[styles.quickAccessIcon, { backgroundColor: "rgba(139, 0, 255, 0.4)" }]}>
                    <Ionicons name="time-outline" size={26} color="#B794F6" />
                  </View>
                  <Text style={styles.quickAccessText}>Historial</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAccessCard} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={styles.quickAccessBlur}>
                <LinearGradient
                  colors={["rgba(255, 0, 85, 0.3)", "rgba(204, 0, 68, 0.2)"]}
                  style={styles.quickAccessGradient}
                >
                  <View style={[styles.quickAccessIcon, { backgroundColor: "rgba(255, 0, 85, 0.4)" }]}>
                    <Ionicons name="star-outline" size={26} color="#FF6B9D" />
                  </View>
                  <Text style={styles.quickAccessText}>Favoritos</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAccessCard} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={styles.quickAccessBlur}>
                <LinearGradient
                  colors={["rgba(255, 215, 0, 0.3)", "rgba(255, 165, 0, 0.2)"]}
                  style={styles.quickAccessGradient}
                >
                  <View style={[styles.quickAccessIcon, { backgroundColor: "rgba(255, 215, 0, 0.4)" }]}>
                    <Ionicons name="settings-outline" size={26} color="#FFD700" />
                  </View>
                  <Text style={styles.quickAccessText}>Ajustes</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAccessCard} activeOpacity={0.8}>
              <BlurView intensity={40} tint="dark" style={styles.quickAccessBlur}>
                <LinearGradient
                  colors={["rgba(0, 212, 255, 0.3)", "rgba(0, 168, 204, 0.2)"]}
                  style={styles.quickAccessGradient}
                >
                  <View style={[styles.quickAccessIcon, { backgroundColor: "rgba(0, 212, 255, 0.4)" }]}>
                    <Ionicons name="help-circle-outline" size={26} color="#00D4FF" />
                  </View>
                  <Text style={styles.quickAccessText}>Ayuda</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#0a0a0a" 
  },
  backgroundGradient: { 
    position: "absolute", 
    width: width * 2, 
    height: height * 2, 
    left: -width / 2, 
    top: -height / 2 
  },
  fallingCoin: { 
    position: "absolute", 
    opacity: 0.4,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  scrollView: { 
    flex: 1 
  },
  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: 24, 
    paddingTop: 60, 
    paddingBottom: 24 
  },
  greeting: { 
    fontSize: 15, 
    color: "rgba(255, 215, 0, 0.7)",
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  userName: { 
    fontSize: 28, 
    fontWeight: "800", 
    color: "#FFD700", 
    marginTop: 4,
    textShadowColor: "rgba(255, 215, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  profileButton: { 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    overflow: "hidden", 
    borderWidth: 2, 
    borderColor: "rgba(255, 215, 0, 0.4)",
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  profileGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  balanceCard: { 
    marginHorizontal: 20, 
    marginBottom: 20, 
    borderRadius: 28, 
    overflow: "hidden",
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  balanceGradient: { 
    padding: 26,
    position: "relative",
  },
  balanceShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "40%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  balanceContent: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "flex-start", 
    marginBottom: 24,
    zIndex: 1,
  },
  balanceLabel: { 
    fontSize: 14, 
    color: "rgba(20, 20, 20, 0.8)", 
    fontWeight: "700",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  balanceAmount: { 
    fontSize: 42, 
    fontWeight: "900", 
    color: "#0a0a0a", 
    marginTop: 2,
    textShadowColor: "rgba(255, 255, 255, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  balanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    gap: 4,
  },
  balanceBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0a5f0a",
    letterSpacing: 0.5,
  },
  balanceIcon: { 
    opacity: 1,
    borderRadius: 24,
    overflow: "hidden",
  },
  balanceIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  balanceActions: { 
    flexDirection: "row", 
    backgroundColor: "rgba(0,0,0,0.15)", 
    borderRadius: 20, 
    padding: 5,
    gap: 5,
  },
  balanceActionButton: { 
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
  actionButtonGradient: {
    flexDirection: "row", 
    justifyContent: "center", 
    alignItems: "center", 
    paddingVertical: 14,
    gap: 8,
  },
  actionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 140, 0, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  balanceActionText: { 
    color: "#1a1a1a", 
    fontWeight: "800", 
    fontSize: 15,
    letterSpacing: 0.3,
  },
  balanceActionDivider: { 
    width: 2, 
    backgroundColor: "rgba(0,0,0,0.1)" 
  },
  slotButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#e60073",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  slotGradient: {
    position: "relative",
  },
  slotShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  slotContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 16,
  },
  slotIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255, 215, 0, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 215, 0, 0.4)",
  },
  slotTextContainer: {
    flex: 1,
  },
  slotTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFF",
    marginBottom: 4,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  slotSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  slotArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 22,
    color: "#FFF",
    fontWeight: "800",
    textShadowColor: "rgba(255, 215, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 215, 0, 0.15)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  seeAll: {
    fontSize: 13,
    color: "#FFD700",
    fontWeight: "700",
  },
  gamesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gameCard: {
    width: (width - 52) / 2,
    height: 140,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  gameGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    gap: 8,
  },
  gameIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  gameTitle: {
    fontSize: 17,
    color: "#FFF",
    fontWeight: "800",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  gameSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  promoCard: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#FF6B00",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 10,
  },
  promoGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    position: "relative",
  },
  promoShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  promoContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flex: 1,
    zIndex: 1,
  },
  promoIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255, 215, 0, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 215, 0, 0.4)",
  },
  promoText: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 19,
    color: "#FFF",
    fontWeight: "800",
    marginBottom: 4,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  promoDescription: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
    marginBottom: 8,
  },
  promoBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 215, 0, 0.9)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  promoBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#1a0a00",
    letterSpacing: 0.8,
  },
  quickAccessGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickAccessCard: {
    width: (width - 52) / 2,
    height: 110,
    borderRadius: 20,
    overflow: "hidden",
  },
  quickAccessBlur: {
    flex: 1,
    overflow: "hidden",
  },
  quickAccessGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  quickAccessIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  quickAccessText: {
    fontSize: 14,
    color: "#FFF",
    fontWeight: "700",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});