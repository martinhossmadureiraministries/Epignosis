package ao.martinhossmadureira.epignosiskoine;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(EpignosisVoicePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
