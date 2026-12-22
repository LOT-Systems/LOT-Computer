#!/usr/bin/env python3
"""Shaded PNG views of the enclosure for the docs (VTK, off-screen). python3 render.py"""
import vtk, enclosure as E
COL = {"H1": (.80, .81, .83), "H2": (.70, .71, .73), "H3": (.90, .91, .93), "GL1": (.10, .10, .11), "LENS": (.05, .05, .07),
       "LCD": (.78, .80, .76), "PCB": (.12, .13, .14), "BT1": (.85, .72, .35), "LRA": (.60, .45, .35), "CAM1": (.25, .30, .45),
       "U1": (.45, .47, .50), "U2": (.55, .75, .60), "U4": (.45, .47, .50), "ANT1": (.95, .95, .90), "SW1_DOME": (.9, .8, .5)}
EXPL = {"H2": 16, "H3": 22, "GL1": 26, "LENS": 26, "LCD": 11, "SW1_DOME": 7, "ANT1": 6, "PCB": 5, "U1": 2, "U2": 2, "U4": 2}
P = E.build()


def shot(name, names, cam, up, explode=False, opacity=None, size=(1400, 1100), scale=30):
    ren = vtk.vtkRenderer(); ren.SetBackground(1, 1, 1)
    for k in names:
        pts, tris = P[k].val().tessellate(0.02, 0.2)
        vp, ca = vtk.vtkPoints(), vtk.vtkCellArray()
        for v in pts: vp.InsertNextPoint(v.x, v.y, v.z + (EXPL.get(k, 0) if explode else 0))
        for t in tris:
            ca.InsertNextCell(3); [ca.InsertCellPoint(i) for i in t]
        pd = vtk.vtkPolyData(); pd.SetPoints(vp); pd.SetPolys(ca)
        nrm = vtk.vtkPolyDataNormals(); nrm.SetInputData(pd); nrm.SplittingOn(); nrm.SetFeatureAngle(25)
        m = vtk.vtkPolyDataMapper(); m.SetInputConnection(nrm.GetOutputPort())
        a = vtk.vtkActor(); a.SetMapper(m); pr = a.GetProperty()
        pr.SetColor(*COL[k]); pr.SetSpecular(.10); pr.SetSpecularPower(25); pr.SetAmbient(.15); pr.SetDiffuse(.80)
        pr.SetOpacity((opacity or {}).get(k, 1)); ren.AddActor(a)
    w = vtk.vtkRenderWindow(); w.SetOffScreenRendering(1); w.SetMultiSamples(8); w.SetSize(*size); w.AddRenderer(ren)
    c = ren.GetActiveCamera(); z = 13 if explode else 2.5
    c.SetFocalPoint(0, 0, z); c.SetPosition(cam[0], cam[1], cam[2] + z); c.SetViewUp(*up)
    c.ParallelProjectionOn(); c.SetParallelScale(scale); ren.ResetCameraClippingRange(); w.Render()
    f = vtk.vtkWindowToImageFilter(); f.SetInput(w); f.Update()
    o = vtk.vtkPNGWriter(); o.SetFileName(str(E.HERE / "img" / name)); o.SetInputConnection(f.GetOutputPort()); o.Write()


if __name__ == "__main__":
    (E.HERE / "img").mkdir(exist_ok=True)
    everything = list(P)
    shot("face.png", everything, (12, -45, 90), (0, 1, 0), opacity={"GL1": .35}, size=(1100, 1100), scale=22)
    shot("exploded.png", everything, (70, -90, 55), (0, 0, 1), explode=True, opacity={"GL1": .45})
    shot("inside-back.png", [k for k in everything if k not in ("H1", "H2", "GL1", "LENS")], (-12, -45, -90), (0, 1, 0), size=(1100, 1100), scale=22)
