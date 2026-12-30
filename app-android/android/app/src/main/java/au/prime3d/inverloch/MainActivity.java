package au.prime3d.inverloch;

import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Collections;

/** The town, full screen. What's different from a web page in Chrome is in here and PhoneFiles.java; app-android/README.md says why. */
public class MainActivity extends BridgeActivity {

    private static final long LEAVE_WITHIN_MS = 2500;
    private long askedToLeave = -LEAVE_WITHIN_MS;
    private boolean asking;
    private boolean closed;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(PhoneFiles.class);
        // (nothing's brought back from last time: the page opens afresh, as it does in a browser)
        super.onCreate(null);
        if (bridge == null) return; // (no WebView on this phone: Capacitor's own page says so)

        WindowManager.LayoutParams look = getWindow().getAttributes();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            look.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(look);
        }
        fullScreen();

        // Both thumbs stay on the sticks: a thumb near an edge is Android's Back, and it takes every finger off the page when it is. With the bars
        // hidden the whole screen can be the page's, so the first swipe from an edge only brings the bars up, and the next one is Android's
        WebView page = bridge.getWebView();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            page.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) ->
                v.setSystemGestureExclusionRects(Collections.singletonList(new Rect(0, 0, r - l, b - t)))
            );
        }

        bridge.addWebViewListener(
            new WebViewListener() {
                @Override
                public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    townClosed();
                    return true; // (or Android closes the whole app with no word why)
                }
            }
        );

        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    back();
                }
            }
        );
    }

    /** Back shuts whatever's open in the town. With nothing open it takes two to leave, so a stray swipe doesn't, and the town's still there when you come back. */
    private void back() {
        if (closed) {
            finish();
            return;
        }
        // (or the page hasn't answered the last one yet, as while the town's opening: that's two as well)
        if (asking || SystemClock.uptimeMillis() - askedToLeave < LEAVE_WITHIN_MS) {
            asking = false;
            askedToLeave = -LEAVE_WITHIN_MS;
            moveTaskToBack(true);
            return;
        }
        asking = true;
        bridge.getWebView().evaluateJavascript("!!(window.anBack && window.anBack())", shut -> {
            if (!asking) return;
            asking = false;
            if ("true".equals(shut)) return;
            askedToLeave = SystemClock.uptimeMillis();
            Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show();
        });
    }

    private void fullScreen() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) fullScreen(); // (the keyboard, a share sheet and other apps bring the bars back)
    }

    /** The phone took the page's memory back. It asks before opening again: by itself, a phone that can't hold the town would open and close for ever. */
    private void townClosed() {
        closed = true;
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this)
            .setTitle(R.string.closed_title)
            .setMessage(R.string.closed_text)
            .setCancelable(false)
            .setPositiveButton(R.string.closed_open, (d, w) -> {
                finish();
                startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
            })
            .setNegativeButton(R.string.closed_leave, (d, w) -> finish())
            .show();
    }

    @Override
    public void onSaveInstanceState(Bundle out) {
        if (!closed) super.onSaveInstanceState(out); // (there's no page left to save)
    }
}
