import threading

class Solution:
    def cancellable(self, fn, args, t):
        executed = [False]
        
        def target():
            if not executed[0]:
                executed[0] = True
                fn(*args)
                
        timer = threading.Timer(t / 1000.0, target)
        timer.start()
        
        def cancelFn():
            if not executed[0]:
                executed[0] = True
                timer.cancel()
                
        return cancelFn