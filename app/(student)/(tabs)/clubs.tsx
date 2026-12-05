import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, RefreshControl, StyleSheet, Text, TextInput, View, Pressable, ScrollView } from "react-native";
import { Search, Users } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { Club, getClubs, joinClub, leaveClub } from "../../../src/services/api";
import { colors } from "../../../theme/colors";

export default function ClubsScreen() {
  const [query,setQuery]=useState("");
  const [clubs,setClubs]=useState<Club[]>([]);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState("");
  const [busyId,setBusyId]=useState<string | null>(null);
  const load=useCallback(async()=>{try{setError("");const result=await getClubs({limit:100,search:query.trim()||undefined});setClubs(result.items);}catch(e){setError(e instanceof Error?e.message:"Unable to load clubs.");}finally{setLoading(false);setRefreshing(false);}},[query]);
  useEffect(()=>{setLoading(true);const timer=setTimeout(()=>{void load();},250);return()=>clearTimeout(timer);},[load]);
  const toggle=async(club:Club)=>{if(busyId)return;setBusyId(club.id);try{const result=club.isJoined?await leaveClub(club.id):await joinClub(club.id);setClubs(items=>items.map(item=>item.id===club.id?{...item,isJoined:!club.isJoined,memberCount:result.memberCount}:item));}catch(e){Alert.alert("Club update failed",e instanceof Error?e.message:"Please try again.");}finally{setBusyId(null);}};
  return <Screen contentStyle={styles.content}>
    <View><Text style={styles.eyebrow}>FIND YOUR COMMUNITY</Text><Text style={styles.title}>Campus clubs</Text><Text style={styles.subtitle}>Meet people who share your interests.</Text></View>
    <View style={styles.search}><Search color={colors.muted} size={18}/><TextInput value={query} onChangeText={setQuery} placeholder="Search clubs..." placeholderTextColor="#98A3B3" style={styles.searchInput}/></View>
    <View style={styles.headingRow}><Text style={styles.count}>{clubs.length} COMMUNITIES</Text><Pressable onPress={()=>{setRefreshing(true);void load();}}><Text style={styles.refresh}>Refresh</Text></Pressable></View>
    <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefreshing(true);void load();}} tintColor={colors.navy}/> } contentContainerStyle={styles.list}>
      {loading?<ActivityIndicator color={colors.navy} style={{marginTop:28}}/>:error?<View style={styles.state}><Text style={styles.error}>{error}</Text><Pressable onPress={()=>{setLoading(true);void load();}}><Text style={styles.refresh}>Try again</Text></Pressable></View>:clubs.length===0?<Text style={styles.empty}>No clubs found. Try another search.</Text>:clubs.map(club=><View key={club.id} style={styles.card}>
        {club.imageUrl?<Image source={{uri:club.imageUrl}} style={styles.icon}/>:<View style={styles.icon}><Users color={colors.navy} size={23}/></View>}
        <View style={styles.details}><Text style={styles.name}>{club.name}</Text><Text style={styles.category}>{club.category} · {club.memberCount} members</Text><Text style={styles.description}>{club.description}</Text></View>
        <Pressable disabled={busyId===club.id} style={[styles.join,club.isJoined&&styles.joined]} onPress={()=>void toggle(club)}><Text style={[styles.joinText,club.isJoined&&styles.joinedText]}>{busyId===club.id?"…":club.isJoined?"Leave":"Join"}</Text></Pressable>
      </View>)}
    </ScrollView>
  </Screen>;
}
const styles=StyleSheet.create({content:{paddingTop:12,gap:18},eyebrow:{color:"#4264D8",fontSize:10,fontWeight:"900",letterSpacing:1.8},title:{color:colors.navy,fontSize:29,fontWeight:"900",marginTop:6},subtitle:{color:colors.muted,fontSize:13,marginTop:5},search:{height:52,backgroundColor:colors.white,borderRadius:15,paddingHorizontal:14,flexDirection:"row",alignItems:"center",gap:10},searchInput:{flex:1,color:colors.navy,fontSize:13},headingRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},count:{color:colors.muted,fontSize:10,fontWeight:"900",letterSpacing:1.2},refresh:{color:"#4264D8",fontWeight:"800",fontSize:12},list:{gap:12,paddingBottom:24},card:{backgroundColor:colors.white,borderRadius:19,padding:14,flexDirection:"row",alignItems:"center",gap:12},icon:{width:48,height:48,borderRadius:16,backgroundColor:colors.lightGreen,alignItems:"center",justifyContent:"center"},details:{flex:1,gap:4},name:{color:colors.navy,fontSize:14,fontWeight:"900"},category:{color:"#65758B",fontSize:10,fontWeight:"700"},description:{color:colors.muted,fontSize:10,lineHeight:15},join:{backgroundColor:colors.navy,borderRadius:12,paddingHorizontal:13,paddingVertical:9},joined:{backgroundColor:colors.lightGreen},joinText:{color:colors.white,fontSize:11,fontWeight:"800"},joinedText:{color:colors.navy},state:{alignItems:"center",gap:12,padding:20},empty:{color:colors.muted,textAlign:"center",padding:20},error:{color:"#A33B3B",textAlign:"center"}});
