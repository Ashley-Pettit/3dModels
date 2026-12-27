import UIKit
import Capacitor

// Explore is played with two thumbs, and a hand can rest on the bar at the bottom of the screen meanwhile. Once a thumb pushes a stick, iOS takes the two together
// for its own swipe (home, or the app switcher) and takes every finger off the game, so the sticks let go. Asked to hold its swipe off, it leaves the first one
// to the game, and only one straight after that is its own. A web page can't ask, so this is only in the app ("Explore's touch sticks" in CLAUDE.md)
class ExploreViewController: CAPBridgeViewController {
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = ExploreViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
