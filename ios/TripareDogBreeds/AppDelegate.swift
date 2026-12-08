import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
@main
class AppDelegate: UIResponder, UIApplicationDelegate {
 var window: UIWindow?
 var factory: RCTReactNativeFactory?
 var delegate: ReactNativeDelegate?
 func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
  let d = ReactNativeDelegate(); d.dependencyProvider = RCTAppDependencyProvider()
  let f = RCTReactNativeFactory(delegate: d); delegate = d; factory = f
  window = UIWindow(frame: UIScreen.main.bounds)
  f.startReactNative(withModuleName: "TripareDogBreeds", in: window, launchOptions: launchOptions)
  return true
 }
}
class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
 override func sourceURL(for bridge: RCTBridge) -> URL? { bundleURL() }
 override func bundleURL() -> URL? {
 #if DEBUG
 return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
 #else
 return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
 #endif
 }
}
