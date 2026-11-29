// @VIBE_J2ME_META {"title":"Bounce Classic J2ME","author":"Vibe Games","version":"1.0","genre":"Platformer","icon":"🔴","desc":"Легендарный красный мячик Nokia: прыгай через шипы и проходи через золотые кольца!","engine":"bounce"}
import javax.microedition.midlet.*;
import javax.microedition.lcdui.*;

public class BounceClassic extends MIDlet {
    private BounceCanvas canvas;

    public void startApp() {
        if (canvas == null) {
            canvas = new BounceCanvas(this);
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

class BounceCanvas extends Canvas implements Runnable {
    private boolean running = false;
    private int ballX = 40, ballY = 200;
    private int vx = 0, vy = 0;
    private int radius = 12;
    private int level = 1;
    private int score = 0;
    private int ringsLeft = 3;
    private final int GRAVITY = 1;
    private final int JUMP_POWER = -12;

    public BounceCanvas(MIDlet midlet) {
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
            updatePhysics();
            repaint();
            try { Thread.sleep(30); } catch (InterruptedException e) {}
        }
    }

    private void updatePhysics() {
        ballX += vx;
        vy += GRAVITY;
        ballY += vy;
        if (ballY > 270 - radius) {
            ballY = 270 - radius;
            vy = 0;
        }
    }

    protected void keyPressed(int keyCode) {
        int action = getGameAction(keyCode);
        if (action == LEFT || keyCode == KEY_NUM4) vx = -4;
        if (action == RIGHT || keyCode == KEY_NUM6) vx = 4;
        if ((action == UP || keyCode == KEY_NUM2 || keyCode == KEY_NUM5) && vy == 0) {
            vy = JUMP_POWER;
        }
    }

    protected void keyReleased(int keyCode) {
        int action = getGameAction(keyCode);
        if (action == LEFT || action == RIGHT || keyCode == KEY_NUM4 || keyCode == KEY_NUM6) {
            vx = 0;
        }
    }

    protected void paint(Graphics g) {
        g.setColor(0x87CEEB);
        g.fillRect(0, 0, getWidth(), getHeight());
        g.setColor(0xB22222);
        g.fillRect(0, 270, getWidth(), 50);
        g.setColor(0xFF2222);
        g.fillArc(ballX - radius, ballY - radius, radius * 2, radius * 2, 0, 360);
    }
}
