package au.prime3d.inverloch;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import org.json.JSONException;
import org.json.JSONObject;

/** The two things a page can do in Chrome but not inside an app on Android: save a picture, and open the share sheet. web/phone.js calls these. */
@CapacitorPlugin(name = "PhoneFiles")
public class PhoneFiles extends Plugin {

    /** { name, type, data: base64 }: in Pictures, Inverloch Prime, where Photos and Gallery find it */
    @PluginMethod
    public void save(PluginCall call) {
        String name = safe(call.getString("name", "")), type = call.getString("type", "image/jpeg"), data = call.getString("data", "");
        if (!type.startsWith("image/") || data.isEmpty()) {
            call.reject("Only pictures");
            return;
        }
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) { // (older ones want a permission for it, so the share sheet, which has Save in it)
                ArrayList<Uri> one = new ArrayList<>();
                one.add(keep(name, data));
                send(null, null, type, one);
                call.resolve();
                return;
            }
            ContentResolver phone = getContext().getContentResolver();
            ContentValues row = new ContentValues();
            row.put(MediaStore.Images.Media.DISPLAY_NAME, name);
            row.put(MediaStore.Images.Media.MIME_TYPE, type);
            row.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/" + getContext().getString(R.string.photos_folder));
            row.put(MediaStore.Images.Media.IS_PENDING, 1);
            Uri at = phone.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, row);
            if (at == null) throw new IOException("No room for it");
            try (OutputStream out = phone.openOutputStream(at)) {
                if (out == null) throw new IOException("Couldn't be opened");
                out.write(Base64.decode(data, Base64.DEFAULT));
            } catch (IOException | RuntimeException e) {
                phone.delete(at, null, null);
                throw e;
            }
            row.clear();
            row.put(MediaStore.Images.Media.IS_PENDING, 0);
            phone.update(at, row, null, null);
            call.resolve();
        } catch (IOException | RuntimeException e) {
            getBridge().executeOnMainThread(() -> Toast.makeText(getContext(), R.string.photo_failed, Toast.LENGTH_LONG).show());
            call.reject("Couldn't save it", e);
        }
    }

    /** { title, text, files: [{ name, type, data: base64 }] }: Android's share sheet */
    @PluginMethod
    public void share(PluginCall call) {
        try {
            ArrayList<Uri> uris = new ArrayList<>();
            String type = "text/plain";
            JSArray files = call.getArray("files", new JSArray());
            for (int i = 0; i < files.length(); i++) {
                JSONObject f = files.getJSONObject(i);
                type = f.optString("type", "image/jpeg");
                uris.add(keep(safe(f.optString("name", "")), f.getString("data")));
            }
            send(call.getString("title"), call.getString("text"), type, uris);
            call.resolve();
        } catch (IOException | JSONException | RuntimeException e) {
            call.reject("Couldn't share it", e);
        }
    }

    private void send(String title, String text, String type, ArrayList<Uri> uris) {
        Intent go = new Intent(uris.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(type);
        if (text != null && !text.isEmpty()) go.putExtra(Intent.EXTRA_TEXT, text);
        if (title != null && !title.isEmpty()) go.putExtra(Intent.EXTRA_SUBJECT, title);
        if (!uris.isEmpty()) {
            if (uris.size() > 1) go.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
            else go.putExtra(Intent.EXTRA_STREAM, uris.get(0));
            ClipData seen = ClipData.newRawUri(null, uris.get(0)); // (lets the app that's picked read them, and the sheet show them)
            for (int i = 1; i < uris.size(); i++) seen.addItem(new ClipData.Item(uris.get(i)));
            go.setClipData(seen);
            go.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        }
        getActivity().startActivity(Intent.createChooser(go, title));
    }

    /** A copy for another app to read, in the app's own cache. What was shared more than a day ago goes. */
    private Uri keep(String name, String data) throws IOException {
        File dir = new File(getContext().getCacheDir(), "shared");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No room for it");
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        File f = new File(dir, name);
        try (FileOutputStream out = new FileOutputStream(f)) {
            out.write(Base64.decode(data, Base64.DEFAULT));
        }
        return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
    }

    private static String safe(String name) {
        String s = name.replaceAll("[^A-Za-z0-9._-]", "-").replaceAll("^[.-]+", "");
        return s.isEmpty() ? "inverloch.jpg" : s.length() > 80 ? s.substring(s.length() - 80) : s;
    }
}
