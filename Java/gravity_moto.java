// @VIBE_J2ME_META {"title":"Gravity Moto J2ME","author":"Vibe Games","version":"1.2","genre":"Trial Racing","icon":"🏍️","desc":"Мототриал через горки и пропасти: держи баланс и доберись до финишного флага!","engine":"gravity"}
import javax.microedition.midlet.*;
import javax.microedition.lcdui.*;

public class GravityMoto extends MIDlet {
    private MotoCanvas canvas;

    public void startApp() {
        if (canvas == null) {
            canvas = new MotoCanvas(this);
        }
        Display.getDisplay(this).setCurrent(canvas);
        canvas.start();
    }

    public void pauseApp() {
        if (canvas != null) canvas.stop();
    }

    public void destroyApp(boolean unconditional) {
        if (canvas != null) canvas.stop();
        notifyDestroyed();
    }
}

class MotoCanvas extends Canvas implements Runnable {
    private boolean running = false;
    private double bikeX = 50.0, bikeY = 200.0;
    private double speed = 0.0;
    private double tiltAngle = 0.0;
    private int trackIndex = 1;

    public MotoCanvas(MIDlet midlet) {
        setFullScreenMode(true);
    }

    public void start() {
        running = true;
        new Thread(this).start();
    }

    public void stop() {
        running = false;
    }

    public void run() {
        while (running) {
            stepSimulation();
            repaint();
            try { Thread.sleep(25); } catch (InterruptedException e) {}
        }
    }

    private void stepSimulation() {
        bikeX += speed;
        speed *= 0.96;
        if (Math.abs(tiltAngle) > 1.45) {
            resetTrack();
        }
    }

    private void resetTrack() {
        bikeX = 50.0;
        speed = 0.0;
        tiltAngle = 0.0;
    }

    protected void keyPressed(int keyCode) {
        int action = getGameAction(keyCode);
        if (action == UP || keyCode == KEY_NUM2) speed = Math.min(speed + 1.2, 8.5);
        if (action == DOWN || keyCode == KEY_NUM8) speed = Math.max(speed - 1.0, -3.0);
        if (action == LEFT || keyCode == KEY_NUM4) tiltAngle -= 0.14;
        if (action == RIGHT || keyCode == KEY_NUM6) tiltAngle += 0.14;
    }

    protected void paint(Graphics g) {
        g.setColor(0x0D131A);
        g.fillRect(0, 0, getWidth(), getHeight());
        g.setColor(0x00FF88);
        g.drawString("TRACK " + trackIndex, 8, 8, Graphics.TOP | Graphics.LEFT);
    }
}
