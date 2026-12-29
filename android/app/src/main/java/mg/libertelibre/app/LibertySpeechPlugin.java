package mg.libertelibre.app;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@CapacitorPlugin(name="LibertySpeech")
public class LibertySpeechPlugin extends Plugin {
 private TextToSpeech engine;
 private boolean ready=false, failed=false, initializing=false, paused=false;
 private volatile boolean destroyed=false;
 private String text="", active="";
 private int offset=0, base=0, end=0, serial=0;
 private final Handler mainHandler=new Handler(Looper.getMainLooper());
 private final List<PluginCall> pendingCalls=new ArrayList<>();
 private final List<Runnable> pendingActions=new ArrayList<>();

 // Keep Android TTS out of the application startup path. Initialize it only when the user requests speech.
 @Override public void load() { }

 private void withEngine(PluginCall call,Runnable action){
  Activity activity=getActivity();
  if(activity==null||destroyed){call.reject("Service vocal indisponible. Réessayez depuis l’application.");return;}
  activity.runOnUiThread(()->{
   if(destroyed){call.reject("Service vocal indisponible.");return;}
   if(ready){action.run();return;}
   if(failed){call.reject("Aucun moteur vocal disponible. Activez la synthèse vocale dans les réglages Android.");return;}
   pendingCalls.add(call);pendingActions.add(action);
   if(!initializing)initializeEngine();
  });
 }

 private void initializeEngine(){
  initializing=true;
  try{
   engine=new TextToSpeech(getContext().getApplicationContext(),status->mainHandler.post(()->{
    initializing=false;
    if(destroyed)return;
    ready=status==TextToSpeech.SUCCESS;
    failed=!ready;
    List<PluginCall> calls=new ArrayList<>(pendingCalls);
    List<Runnable> actions=new ArrayList<>(pendingActions);
    pendingCalls.clear();pendingActions.clear();
    if(!ready){
     for(PluginCall call:calls)call.reject("Aucun moteur vocal disponible. Activez la synthèse vocale dans les réglages Android.");
     return;
    }
    for(int index=0;index<actions.size();index++){try{actions.get(index).run();}catch(Exception e){calls.get(index).reject("La synthèse vocale n’a pas pu exécuter cette demande.",e);}}
   }));
   if(engine==null)throw new IllegalStateException("TextToSpeech indisponible");
   engine.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){onUi(()->{if(id.equals(active)){event("start",base,"");event("boundary",base,"");}});}
    public void onDone(String id){onUi(()->{if(!id.equals(active)||paused)return;offset=end;if(offset<text.length())next();else{active="";background(false);event("end",offset,"");}});}
    public void onError(String id){onUi(()->{if(id.equals(active)){active="";background(false);event("error",offset,"Le moteur vocal a échoué. Vérifiez les voix installées dans les réglages Android.");}});}
    @Override public void onRangeStart(String id,int start,int finish,int frame){onUi(()->{if(id.equals(active)&&!paused){offset=base+start;event("boundary",offset,"");}});}
   });
  }catch(Exception e){
   initializing=false;failed=true;ready=false;
   if(engine!=null){try{engine.stop();engine.shutdown();}catch(Exception ignored){}engine=null;}
   List<PluginCall> calls=new ArrayList<>(pendingCalls);pendingCalls.clear();pendingActions.clear();
   for(PluginCall call:calls)call.reject("Impossible d’initialiser la synthèse vocale sur cet appareil.");
  }
 }

 private void onUi(Runnable action){
  if(destroyed)return;
  mainHandler.post(()->{if(!destroyed)action.run();});
 }
 private void event(String type,int index,String error){
  JSObject o=new JSObject();o.put("type",type);o.put("charIndex",index);o.put("error",error);notifyListeners("speech",o);
 }
 private void background(boolean active){
  try{
   android.content.Intent i=new android.content.Intent(getContext(),LibertyAudioService.class);
   if(active){
    i.setAction(LibertyAudioService.ACTION_TTS_START);
    if(android.os.Build.VERSION.SDK_INT>=26)getContext().startForegroundService(i);else getContext().startService(i);
   }else{
    i.setAction(LibertyAudioService.ACTION_TTS_STOP);
    getContext().startService(i);
   }
  }catch(Exception ignored){ }
 }
 private void next(){
  if(engine==null||!ready){event("error",offset,"Le moteur vocal n’est pas prêt.");return;}
  base=offset;end=Math.min(text.length(),base+160);
  if(end<text.length()){int space=text.lastIndexOf(' ',end);if(space>base)end=space+1;}
  active="liberte-"+(++serial);
  try{
   if(engine.speak(text.substring(base,end),TextToSpeech.QUEUE_FLUSH,null,active)==TextToSpeech.ERROR){
    active="";background(false);event("error",offset,"Impossible de démarrer la synthèse vocale.");
   }
  }catch(Exception e){active="";background(false);event("error",offset,"La synthèse vocale est indisponible sur cet appareil.");}
 }
 @PluginMethod public void voices(PluginCall c){
  withEngine(c,()->{
   JSArray list=new JSArray();
   if(engine.getVoices()!=null)for(Voice v:engine.getVoices()){
    JSObject o=new JSObject();o.put("name",v.getName());o.put("lang",v.getLocale().toLanguageTag());o.put("default",v.equals(engine.getDefaultVoice()));list.put(o);
   }
   JSObject result=new JSObject();result.put("voices",list);c.resolve(result);
  });
 }
 @PluginMethod public void speak(PluginCall c){
  withEngine(c,()->{
   String value=c.getString("text","");
   if(value.trim().isEmpty()){c.reject("Aucun texte à lire.");return;}
   try{
    active="";engine.stop();
    int result=engine.setLanguage(Locale.forLanguageTag(c.getString("lang","fr-FR")));
    if(result<0){c.reject("La voix de cette langue n’est pas installée. Installez-la dans les réglages de synthèse vocale Android.");return;}
    String name=c.getString("voice","");
    if(engine.getVoices()!=null)for(Voice v:engine.getVoices())if(v.getName().equals(name)){engine.setVoice(v);break;}
    engine.setSpeechRate(Math.max(.5f,Math.min(1.5f,c.getFloat("rate",.75f))));
    text=value;offset=0;paused=false;background(true);next();c.resolve();
   }catch(Exception e){background(false);c.reject("Impossible de démarrer la synthèse vocale.",e);}
  });
 }
 @PluginMethod public void pause(PluginCall c){
  Activity a=getActivity();if(a==null){c.resolve();return;}
  a.runOnUiThread(()->{paused=true;active="";if(engine!=null)engine.stop();background(false);c.resolve();});
 }
 @PluginMethod public void resume(PluginCall c){
  withEngine(c,()->{if(paused&&offset<text.length()){paused=false;background(true);next();}c.resolve();});
 }
 @PluginMethod public void stop(PluginCall c){
  Activity a=getActivity();if(a==null){c.resolve();return;}
  a.runOnUiThread(()->{active="";paused=false;text="";offset=0;if(engine!=null)engine.stop();background(false);c.resolve();});
 }
 @Override protected void handleOnDestroy(){
  destroyed=true;mainHandler.removeCallbacksAndMessages(null);
  for(PluginCall call:pendingCalls)call.reject("Lecture vocale interrompue à la fermeture de l’application.");
  pendingCalls.clear();pendingActions.clear();
  if(engine!=null){try{engine.stop();engine.shutdown();}catch(Exception ignored){}engine=null;}
 }
}
